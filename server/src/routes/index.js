import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import authRoutes from './authRoutes.js';
import learningRoutes from './learningRoutes.js';
import postRoutes from './postRoutes.js';
import commentRoutes from './commentRoutes.js';
import userRoutes from './userRoutes.js';
import groupRoutes from './groupRoutes.js';
import adminRoutes from './adminRoutes.js';
import notificationRoutes from './notificationRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/learning', learningRoutes);
router.use('/posts', postRoutes);
router.use('/comments', commentRoutes);
router.use('/users', userRoutes);
router.use('/groups', groupRoutes);
router.use('/admin', adminRoutes);
router.use('/notifications', notificationRoutes);
// Phase 3:  /learning
// Phase 4:  /users, /posts, /comments
// Phase 5:  /groups
// Phase 6:  /admin
// Phase 7:  /notifications

export default router;
