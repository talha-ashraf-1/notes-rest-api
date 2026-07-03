import express from "express";
const router = express.Router();

let notes = [{
    id: 1,
    title: `9Th Dimention`,
    content: `A level that contains all possible universes with all possible laws of physics and all possible histories`
    },{
        id: 2,
        title: `7Th Dimention`,
        content: `A collection of universes that began with different initial conditions altogether`
    }
]

let nextid = 3;

router.get("/", (req, res) => {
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
router.get("/:id", (req, res) => {
    const Id = Number(req.params.id);
    if(isNaN(Id)){
        return res.status(400).json({
            success: false,
            message: "Invalid ID",
            data: []
        });
    }
    const note = notes.find(n => n.id === Id);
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
router.post("/", (req, res) => {
    const {title, content} = req.body;
    if(!title){
        return res.status(400).json({
            success: false,
            message: `Title Is Missing !~!`,
            data: []
        });
    } else if(!content){
        return res.status(400).json({
            success: false,
            message: `Content Is Missing !~!`,
            data: []
        });
    } else {
        const newNote = {
            id: nextid++,
            title: title,
            content: content
        }
        notes.push(newNote);
        res.status(201).json({
            success: true,
            message: `Note created with ID ${newNote.id}`,
            data: newNote
        });
    }
});
router.put("/:id", (req, res) => {
    const target = Number(req.params.id);
    if (isNaN(target)) {
        return res.status(400).json({
            success: false,
            message: "Invalid ID"
        });
    }
    const note = notes.find(n => n.id === target);
    if(!note){
        return res.status(404).json({
            success: false,
            message: `Corresponding Note Not Found !~!`,
            data: []
        });
    }
    const {title, content} = req.body;
    // if(!title){
    //     return res.status(400).json({
    //         success: false,
    //         message: `Title Is Missing !~!`,
    //         data: []
    //     });
    // }
    // if(!content){
    //     return res.status(400).json({
    //         success: false,
    //         message: `Content Missing`,
    //         data: []
    //     })
    // }
    if(title){
        note.title = title;
    }
    if(content){
        note.content = content;
    }
    res.status(200).json({
        success: true,
        message: `Note Updated`,
        data: note
    });
});
router.delete("/:id", (req, res) => {
    // if(notes.length === 0){
    //     return res.status(404).json({
    //         success: false,
    //         message: `No Note Found`,
    //         data: []
    //     });
    // }
    const target = Number(req.params.id);
    if (isNaN(target)) {
        return res.status(400).json({
            success: false,
            message: "Invalid ID"
        });
    }
    const index = notes.findIndex( n => n.id === target);
    if(index === -1){
        return res.status(404).json({
            success: false,
            message: `Target Note Not Found`,
            data: []
        });
    }
    const [note] = notes.splice(index, 1);
    // return res.status(200).json({
    //     success: true,
    //     message: `Note Deleted, Updated Array ..... `,
    //     data: notes
    // });

    return res.status(200).json({
        success: true,
        message: `Following Note Deleted .... `,
        data: note
    });
});

export default router;