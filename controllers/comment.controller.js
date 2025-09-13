import prisma from "../database/db.js";

export const createComments = async (req, res) => {
  try {
    const userId = req.id;
    const videoId = req.params.id;
    const { content } = req.body;
    if (!content || !videoId || !userId) {
      return res.status(400).json({
        message: "All fields are rquired",
        success: false,
      });
    }
    const uid = Number(userId);
    const vid = Number(videoId);
    if (!Number.isInteger(uid) || !Number.isInteger(vid)) {
      return res.status(400).json({
        success: false,
        message: "userId and videoId must be integers",
      });
    }
    const comment = await prisma.comment.create({
      data: {
        content,
        userId: uid,
        videoId: vid,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avtarUrl: true,
            bio: true,
            socialLinks: true,
            updatedAt: true,
          },
        },
        video: true,
      },
    });
    return res.status(201).json({
      message: "Comment Created",
      success: true,
      comment,
    });
  } catch (error) {
    if (error.code === "P2003") {
      return res.status(400).json({
        message: "Invalid userId or VideoId",
        success: false,
      });
    }

    return res.status(500).json({
      message: error.message,
      success: false,
    });
  }
};
export const getCommentsByVideo = async (req, res) => {
  try {
    const { id: videoId } = req.params;

    if (!videoId || isNaN(videoId)) {
      return res.status(400).json({
        message: "Valid videoId is required",
        success: false,
      });
    }

    const comments = await prisma.comment.findMany({
      where: {
        videoId: Number(videoId),
        isDeleted: false,
      },
      select: {
        id: true,
        content: true,
        createdAt: true,
        user: {
          select: {
            id: true,
            name: true,
            avtarUrl: true,
            bio: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({
      message: "Comments fetched successfully",
      success: true,
      comments,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || "Something went wrong",
      success: false,
    });
  }
};

export const updateComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const userId = req.id;

    if (!id || isNaN(id) || !content) {
      return res.status(400).json({
        success: false,
        message: "Valid commentId and content are required",
      });
    }

    const comment = await prisma.comment.findUnique({
      where: { id: Number(id) },
    });

    if (!comment || comment.isDeleted) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
      });
    }

    if (comment.userId !== Number(userId)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this comment",
      });
    }

    const updatedComment = await prisma.comment.update({
      where: { id: Number(id) },
      data: { content },
    });

    return res.status(200).json({
      success: true,
      message: "Comment updated successfully",
      updatedComment,
    });
  } catch (error) {
    console.error("Error updating comment:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
export const deleteComment = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.id;

    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: "Valid commentId is required",
      });
    }

    const comment = await prisma.comment.findUnique({
      where: { id: Number(id) },
    });

    if (!comment || comment.isDeleted) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
      });
    }

    if (comment.userId !== Number(userId)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this comment",
      });
    }

    await prisma.comment.update({
      where: { id: Number(id) },
      data: { isDeleted: true, deletedAt: new Date() },
    });

    return res.status(200).json({
      success: true,
      message: "Comment deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting comment:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const hardDeleteComment = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: "Valid commentId is required",
      });
    }

    await prisma.comment.delete({
      where: { id: Number(id) },
    });

    return res.status(200).json({
      message: "Comment permanently deleted",
      success: true,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        message: "Comment not found",
        success: false,
      });
    }
    return res.status(500).json({
      message: error.message,
      success: false,
    });
  }
};

export const getSingleComment = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id || isNaN(id)) {
      return res.status(400).json({
        message: "Valid Comment id is required",
        success: false,
      });
    }
    const comment = await prisma.comment.findUnique({
      where: { id: Number(id) },
      select: {
        id: true,
        content: true,
        createdAt: true,
        isDeleted: true,
        deletedAt: true,

        user: {
          select: {
            id: true,
            name: true,
            avtarUrl: true,
            bio: true,
          },
        },
        video: {
          select: {
            id: true,
            title: true,
           
          },
        },
      },
    });
      if (!comment || comment.isDeleted) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
      });
    }
 return res.status(200).json({
      success: true,
      message: "Comment fetched successfully",
      comment,
    });
  } catch (error) {
    console.log(error);
  }
};
