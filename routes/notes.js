import {z as zod} from "zod";
import express from "express";
import { prisma } from "../prisma.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { createNoteSchema, updateNoteSchema, idParamSchema } from "../schemas/note.schema.js";
import { roleBasedAccess } from "../middleware/roleBasedAccess.js";

const router = express.Router();

router.get("/", asyncHandler(async(req, res) => {
    const notes = await prisma.notes.findMany({
        where: {
            OR: [
                {userId: req.user.userId},
                {isPublic: true}
            ]
        },
        orderBy: {id: "asc"}
    });
    if(notes.length === 0){
        res.status(200).json({
            success: false,
            message: `Notes array is Empty`,
            data: []
        });
    } else {
        res.status(200).json({
            success: true,
            message: `Here are all Notes`,
            data: notes
        });
    }
}));
router.get("/all", roleBasedAccess("admin"), asyncHandler(async(req, res) => {
    const notes = await prisma.notes.findMany({ orderBy: {id: "asc"} });
    return res.status(200).json({
        success: true,
        message: "All notes (admin)",
        data: notes
    });
}));
router.get("/:id", validate(idParamSchema, "params"), asyncHandler(async(req, res) => {
    const Id = req.params.id;
    const note = await prisma.notes.findUnique({
        where: {id: Id}
    });
    const isOwner = note && note.userId === req.user.userId;
    const isAdmin = req.user.role === "admin";
    if(!note || (!isAdmin  &&  !isOwner  &&  !note.isPublic)){
        return res.status(404).json({
            success: false,
            message: `Note corresponding to give ID Not Found`,
            data: []
        });
    }
    res.status(200).json({
        success: true,
        message: `Here is note corresponding to given ID`,
        data: note
    });
}));
router.post("/", validate(createNoteSchema), asyncHandler(async(req, res) => {
    const {title, content, isPublic} = req.body;
    const newNote = await prisma.notes.create({
        data: {
            title, 
            content, 
            userId: req.user.userId,
            isPublic
        }
    });
    return res.status(201).json({
        success: true,
        message: `Note created with ID ${newNote.id}`,
        data: newNote
    });
}));
router.put("/:id", validate(idParamSchema, "params"), validate(updateNoteSchema), asyncHandler(async(req, res) => {
    const target = req.params.id;
    const existing = await prisma.notes.findUnique({
        where: {id: target}
    });
    const isOwner = existing && existing.userId === req.user.userId;
    const isAdmin = req.user.role === "admin";
    if(!existing || (!isAdmin && !isOwner)){
        return res.status(404).json({
            success: false,
            message: "Notes Corresponding To Given Id Not Found",
            data: []
        });
    }
    const {title, content, isPublic} = req.body;
    const updated = {}
    if(title){
        updated.title = title;
    }
    if(content){
        updated.content = content;
    }
    if(typeof isPublic === "boolean"){
        updated.isPublic = isPublic;
    }
    const note = await prisma.notes.update({
        where: {id: target},
        data: updated
    });
    return res.status(200).json({
        success: true,
        message: `Note Updated`,
        data: note
    });
}));
router.delete("/:id", validate(idParamSchema, "params"), asyncHandler(async(req, res) => {
    const target = req.params.id;
    const existing = await prisma.notes.findUnique({
        where: {id: target}
    });
    if(!existing){
        return res.status(404).json({
            success: false,
            message: "Notes Corresponding To Given Id Not Found",
            data: []
        });
    }
    if(existing.userId !== req.user.userId  &&  req.user.role != "admin"){
        return res.status(404).json({
            success: false,
            message: "Notes Corresponding To Given Id not Found OR You're Not Allowed To Perform This Action",
            data: []
        });
    }
    const note = await prisma.notes.delete({
        where: {id: target}
    });
    return res.status(200).json({
        success: true,
        message: `Following Note Deleted .... `,
        data: note
    });
}));

export default router;