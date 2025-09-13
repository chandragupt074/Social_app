import express from "express"
import { createComments, deleteComment, getCommentsByVideo, getSingleComment, hardDeleteComment, updateComment } from "../controllers/comment.controller.js";
import isAuthenticated from "../middlewares/isAuthenticated.js";

const  router = express.Router();

router.route('/:id/comments').post(isAuthenticated,createComments)
router.route('/:id/comments').get(isAuthenticated,getCommentsByVideo)
router.route('/:id/comments/:id').get(isAuthenticated,getSingleComment)
router.route('/comments/:id').put(isAuthenticated,updateComment)
router.route('/comments/:id').delete(isAuthenticated,deleteComment)
router.route('/comments/:id').delete(isAuthenticated,hardDeleteComment)




export default router