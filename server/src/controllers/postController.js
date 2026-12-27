import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import {
  addCommentToPost,
  createPost,
  createPostFromLearningEntry,
  deletePost,
  getPostById,
  listFeedPosts,
  listMyPosts,
  listPostComments,
  listPostReactions,
  reportPost,
  togglePostLike,
  updatePost,
} from '../services/postService.js';
import { createNotification } from '../services/notificationService.js';

export const publishPost = asyncHandler(async (req, res) => {
  const post = await createPost(req.user._id, req.body);
  return sendSuccess(res, 201, 'Post published successfully.', { post });
});

export const publishFromLearning = asyncHandler(async (req, res) => {
  const post = await createPostFromLearningEntry(req.user._id, req.params.entryId, {
    isAnonymous: Boolean(req.body?.isAnonymous),
  });
  return sendSuccess(res, 201, 'Learning entry shared as a post!', { post });
});

export const getFeed = asyncHandler(async (req, res) => {
  const { items, meta } = await listFeedPosts(req.user._id, {
    filter: req.query.filter || 'latest',
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 10,
    hashtag: req.query.hashtag || '',
    search: req.query.search || '',
  });
  return sendSuccess(res, 200, 'Feed loaded.', { posts: items }, meta);
});

export const getMyPosts = asyncHandler(async (req, res) => {
  const { items, meta } = await listMyPosts(req.user._id, {
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 10,
    anonymousOnly: req.query.anonymousOnly === 'true',
  });
  return sendSuccess(res, 200, 'Your posts loaded.', { posts: items }, meta);
});

export const getSinglePost = asyncHandler(async (req, res) => {
  const post = await getPostById(req.user._id, req.params.id);
  return sendSuccess(res, 200, 'Post loaded.', { post });
});

export const editPost = asyncHandler(async (req, res) => {
  const post = await updatePost(req.user._id, req.params.id, req.body);
  return sendSuccess(res, 200, 'Post updated successfully.', { post });
});

export const removePost = asyncHandler(async (req, res) => {
  const result = await deletePost(req.user._id, req.params.id);
  return sendSuccess(res, 200, 'Post deleted.', result);
});

export const getPostReactions = asyncHandler(async (req, res) => {
  const data = await listPostReactions(req.user._id, req.params.id, { reaction: req.query.reaction || '' });
  return sendSuccess(res, 200, 'Reactions loaded.', data);
});

export const likeOrUnlikePost = asyncHandler(async (req, res) => {
  const result = await togglePostLike(req.user._id, req.params.id, req.body.reaction, {
    isAnonymous: Boolean(req.body?.isAnonymous),
  });
  if (result.liked && result.postOwnerId && String(result.postOwnerId) !== String(req.user._id)) {
    const maskedReaction = Boolean(req.body?.isAnonymous);
    await createNotification({
      recipientId: result.postOwnerId,
      actorId: req.user._id,
      isAnonymousActor: maskedReaction,
      type: 'like',
      entityType: 'post',
      entityId: req.params.id,
      // Masked reactions must never reveal the learner identity in notification text.
      message: maskedReaction
        ? 'Someone reacted to your post.'
        : `${req.user.fullName} reacted to your post.`,
    });
  }
  return sendSuccess(res, 200, result.liked ? 'Post liked.' : 'Like removed.', {
    liked: result.liked,
    likeCount: result.likeCount,
    reaction: result.reaction,
    reactionSummary: result.reactionSummary,
    viewerReactions: result.viewerReactions,
  });
});

export const getComments = asyncHandler(async (req, res) => {
  const { items, meta } = await listPostComments(req.user._id, req.params.id, {
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 20,
  });
  return sendSuccess(res, 200, 'Comments loaded.', { comments: items }, meta);
});

export const createComment = asyncHandler(async (req, res) => {
  const { comment, postOwnerId } = await addCommentToPost(req.user._id, req.params.id, req.body);
  if (postOwnerId && String(postOwnerId) !== String(req.user._id)) {
    const isAnon = Boolean(comment.isAnonymous);
    await createNotification({
      recipientId: postOwnerId,
      actorId: req.user._id,
      isAnonymousActor: isAnon,
      type: 'comment',
      entityType: 'post',
      entityId: req.params.id,
      commentId: comment.id,
      // Strict anonymous masking: NEVER reveal commenter's identity in notification text.
      message: isAnon
        ? 'Someone commented on your post.'
        : `${req.user.fullName} commented on your post.`,
    });
  }
  return sendSuccess(res, 201, 'Comment posted.', { comment });
});

export const submitPostReport = asyncHandler(async (req, res) => {
  const report = await reportPost(req.user._id, req.params.id, req.body);
  return sendSuccess(res, 201, 'Report submitted for administrator review.', { report });
});
