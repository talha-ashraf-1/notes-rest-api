import express from "express";
import { prisma } from "../prisma.js";
import { roleBasedAccess } from "../middleware/roleBasedAccess.js";

const router = express.Router();

router.get("/", async(req, res) => {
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
});
router.get("/all", roleBasedAccess("admin"), async(req, res) => {
    const notes = await prisma.notes.findMany({ orderBy: {id: "asc"} });
    return res.status(200).json({
        success: true,
        message: "All notes (admin)",
        data: notes
    });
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
});
router.post("/", async(req, res) => {
    const {title, content, isPublic} = req.body;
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
        data: {
            title, 
            content, 
            userId: req.user.userId,
            isPublic: typeof isPublic === "boolean" ? isPublic: false
        }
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
});
router.delete("/:id", async(req, res) => {
    const target = Number(req.params.id);
    if (isNaN(target)) {
        return res.status(400).json({
            success: false,
            message: "Invalid ID"
        });
    }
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
});

export default router;