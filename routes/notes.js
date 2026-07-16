import express from "express";
import { prisma } from "../prisma.js";

const router = express.Router();

router.get("/", async(req, res) => {
    const notes = await prisma.notes.findMany({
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
});
router.get("/:id", async(req, res) => {
    const Id = Number(req.params.id);
    if(isNaN(Id)){
        return res.status(400).json({
            success: false,
            message: "Invalid ID",
            data: []
        });
    }
    const note = await prisma.notes.findUnique({
        where: {id: Id}
    });
    if(!note){
        return res.status(404).json({
            success: false,
            message: `Note corresponding to give ID Not Found`,
            data: []
        });
    } else {
        res.status(200).json({
            success: true,
            message: `Here is note corresponding to given ID`,
            data: note
        });
    }
});
router.post("/", async(req, res) => {
    const {title, content} = req.body;
    if(!title){
        return res.status(400).json({
            success: false,
            message: `Title Is Missing !~!`,
            data: []
        });
    }
    if(!content){
        return res.status(400).json({
            success: false,
            message: `Content Is Missing !~!`,
            data: []
        });
    }
    const newNote = await prisma.notes.create({
        data: {title, content}
    });
    return res.status(201).json({
        success: true,
        message: `Note created with ID ${newNote.id}`,
        data: newNote
    });
});
router.put("/:id", async(req, res) => {
    const target = Number(req.params.id);
    if (isNaN(target)) {
        return res.status(400).json({
            success: false,
            message: "Invalid ID"
        });
    }
    const {title, content} = req.body;
    const updated = {}
    if(title){
        updated.title = title;
    }
    if(content){
        updated.content = content;
    }
    try {
        const note = await prisma.notes.update({
            where: {id: target},
            data: updated
        });
        return res.status(200).json({
            success: true,
            message: `Note Updated`,
            data: note
        });
    } catch (err) {
        return res.status(404).json({
            success: false,
            message: "Note Corresponding to given ID Not Found",
            data: []
        });
    }
});
router.delete("/:id", async(req, res) => {
    const target = Number(req.params.id);
    if (isNaN(target)) {
        return res.status(400).json({
            success: false,
            message: "Invalid ID"
        });
    }
    try {
        const note = await prisma.notes.delete({
            where: {id: target}
        });
        return res.status(200).json({
            success: true,
            message: `Following Note Deleted .... `,
            data: note
        });
    } catch (err) {
        return res.status(404).json({
            success: false,
            message: "Note Corresponding To Given Id Not Found !~! ",
            data: []
        });
    }
});

export default router;