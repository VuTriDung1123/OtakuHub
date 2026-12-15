import { asyncHandler } from '../../utils/errors.js';
import {
  createComment,
  createPost,
  deleteComment,
  deletePost,
  getPostById,
  listComments,
  listPosts,
  togglePostLike,
  updateComment,
  updatePost,
} from './posts.service.js';

export const listPostsController = asyncHandler(async (req, res) => {
  const result = await listPosts({
    category: req.query.category,
    cursor: req.query.cursor,
    limit: req.query.limit,
    userId: req.user.id,
  });
  return res.status(200).json(result);
});

export const getPostByIdController = asyncHandler(async (req, res) => {
  const post = await getPostById(req.params.id, req.user.id);
  return res.status(200).json({ post });
});

export const createPostController = asyncHandler(async (req, res) => {
  const post = await createPost(req.user.id, req.body);
  return res.status(201).json({ post });
});

export const updatePostController = asyncHandler(async (req, res) => {
  const post = await updatePost(req.params.id, req.user.id, req.body);
  return res.status(200).json({ post });
});

export const deletePostController = asyncHandler(async (req, res) => {
  const result = await deletePost(req.params.id, req.user.id);
  return res.status(200).json(result);
});

export const togglePostLikeController = asyncHandler(async (req, res) => {
  const result = await togglePostLike(req.params.id, req.user.id);
  return res.status(200).json(result);
});

export const listCommentsController = asyncHandler(async (req, res) => {
  const result = await listComments(req.params.id, req.query);
  return res.status(200).json(result);
});

export const createCommentController = asyncHandler(async (req, res) => {
  const comment = await createComment(
    req.params.id,
    req.user.id,
    req.body.content,
  );
  return res.status(201).json({ comment });
});

export const updateCommentController = asyncHandler(async (req, res) => {
  const comment = await updateComment(
    req.params.id,
    req.user.id,
    req.body.content,
  );
  return res.status(200).json({ comment });
});

export const deleteCommentController = asyncHandler(async (req, res) => {
  const result = await deleteComment(req.params.id, req.user.id);
  return res.status(200).json(result);
});
