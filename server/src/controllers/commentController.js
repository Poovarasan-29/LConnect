import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { deleteComment, updateComment } from '../services/postService.js';

export const editComment = asyncHandler(async (req, res) => {
  const comment = await updateComment(req.user._id, req.params.id, req.body.content);
  return sendSuccess(res, 200, 'Comment updated.', { comment });
});

export const removeComment = asyncHandler(async (req, res) => {
  const result = await deleteComment(req.user._id, req.params.id);
  return sendSuccess(res, 200, 'Comment deleted.', result);
});
