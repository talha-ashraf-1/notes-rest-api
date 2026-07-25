import { title } from "node:process";
import {z as zod} from "zod";

export const idParamSchema = zod.object({
    id: zod.coerce.number({ invalid_type_error: "Invalid Type"}).int()
});

export const createNoteSchema = zod.object({
    title: zod.string().min(1, "Title Is Missing !~!"),
    content: zod.string().min(1, "Content Is Missing !~!"),
    isPublic: zod.boolean().optional().default(false)
});

export const updateNoteSchema = zod.object({
    title: zod.string().min(1, "Title Cannot Be Empty !~!"),
    content: zod.string().min(1, "Content Cannot Be Empty !~!"),
    isPublic: zod.boolean().optional()
});