import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CreateQuizDto } from './dto/create-quiz.dto';
import { SubmitAttemptDto } from './dto/submit-attempt.dto';
import { UpdateQuizDto } from './dto/update-quiz.dto';
import {
  QuizAttempt,
  QuizAttemptDocument,
} from './schema/quiz-attempt.schema';
import { Quiz, QuizDocument } from './schema/quiz.schema';

@Injectable()
export class QuizzesService {
  constructor(
    @InjectModel(Quiz.name) private quizModel: Model<QuizDocument>,
    @InjectModel(QuizAttempt.name)
    private attemptModel: Model<QuizAttemptDocument>,
  ) {}

  findPublic() {
    return this.quizModel.find({ isActive: true }).sort({ createdAt: -1 }).lean();
  }

  findAllAdmin() {
    return this.quizModel.find().sort({ createdAt: -1 }).lean();
  }

  create(dto: CreateQuizDto) {
    return this.quizModel.create(dto);
  }

  async update(id: string, dto: UpdateQuizDto) {
    const updated = await this.quizModel
      .findByIdAndUpdate(id, { $set: dto }, { new: true })
      .lean();
    if (!updated) throw new NotFoundException('Test tapılmadı');
    return updated;
  }

  async incrementView(id: string) {
    const updated = await this.quizModel
      .findByIdAndUpdate(id, { $inc: { views: 1 } }, { new: true })
      .lean();
    return { views: updated?.views ?? 0 };
  }

  async toggleStatus(id: string, isActive: boolean) {
    const updated = await this.quizModel
      .findByIdAndUpdate(id, { $set: { isActive } }, { new: true })
      .lean();
    if (!updated) throw new NotFoundException('Test tapılmadı');
    return updated;
  }

  async submitAttempt(quizId: string, userId: string, dto: SubmitAttemptDto) {
    const MAX_ATTEMPTS_PER_QUIZ = 3;
    const isQuizObjectId = Types.ObjectId.isValid(quizId);
    const quiz = isQuizObjectId
      ? await this.quizModel.findById(quizId).lean()
      : await this.quizModel.findOne({ id: quizId } as any).lean();

    const userObjId = Types.ObjectId.isValid(userId)
      ? new Types.ObjectId(userId)
      : userId;
    const resolvedQuizId = quiz?._id
      ? new Types.ObjectId(String(quiz._id))
      : isQuizObjectId
        ? new Types.ObjectId(quizId)
        : new Types.ObjectId();

    const userFilter =
      userObjId instanceof Types.ObjectId
        ? { $or: [{ userId: userObjId }, { userId: userId as any }] }
        : { userId };

    const previousAttempts = await this.attemptModel
      .find({
        $and: [userFilter, { quizId: resolvedQuizId }],
      })
      .sort({ createdAt: 1 })
      .lean();

    if (previousAttempts.length >= MAX_ATTEMPTS_PER_QUIZ) {
      throw new BadRequestException(
        'Bu test üçün maksimum 3 cəhd limitiniz bitib.',
      );
    }

    let score = Number(dto.correctCount ?? 0);
    let earnedXp = Number(dto.xpEarned ?? 0);
    let totalQuestions = Number(dto.totalQuestions ?? 1) || 1;
    let percentage = Number(dto.scorePercent ?? 0);
    let passed = Boolean(dto.passed);
    let quizTitle = dto.quizTitle || 'Test';

    if (quiz) {
      quizTitle = quiz.title || quizTitle;
      const activeQuestions = Array.isArray(quiz.questions)
        ? quiz.questions.filter((q) => q.isActive !== false)
        : [];

      // Collect questions already answered correctly in any previous attempt
      const previouslyCorrectIds = new Set<string>();
      for (const prev of previousAttempts) {
        const prevAnswers = (prev.answers || {}) as Record<string, number>;
        for (const q of activeQuestions) {
          if (prevAnswers[q.id] === q.correctIndex) {
            previouslyCorrectIds.add(q.id);
          }
        }
      }

      if (
        dto.answers &&
        Object.keys(dto.answers).length > 0 &&
        activeQuestions.length > 0
      ) {
        score = 0;
        earnedXp = 0;
        for (const q of activeQuestions) {
          if (dto.answers[q.id] === q.correctIndex) {
            score += 1;
            // Award XP ONLY if this question was NOT answered correctly in previous attempts
            if (!previouslyCorrectIds.has(q.id)) {
              earnedXp += q.xpPoints ?? 50;
            }
          }
        }
        totalQuestions = activeQuestions.length || 1;
        percentage = Math.round((score / totalQuestions) * 100);
        passed = percentage >= (quiz.passingScore ?? 80);
      }

      if (previousAttempts.length === 0) {
        await this.quizModel
          .findByIdAndUpdate(quiz._id, {
            $inc: { participantsCount: 1 },
          })
          .catch(() => {});
      }
    }

    return this.attemptModel.create({
      userId: userObjId,
      userName: dto.userName || 'İstifadəçi',
      quizId: resolvedQuizId,
      quizTitle,
      score,
      totalQuestions,
      percentage,
      passed,
      earnedXp,
      answers: dto.answers || {},
    });
  }

  findMyAttempts(userId: string) {
    const userObjId = Types.ObjectId.isValid(userId)
      ? new Types.ObjectId(userId)
      : null;
    const filter = userObjId
      ? { $or: [{ userId: userObjId }, { userId: userId as any }] }
      : { userId };
    return this.attemptModel
      .find(filter)
      .sort({ createdAt: -1 })
      .lean();
  }

  async leaderboard() {
    return this.attemptModel.aggregate([
      {
        $group: {
          _id: { userId: '$userId', quizId: '$quizId' },
          userName: { $last: '$userName' },
          quizXp: { $sum: '$earnedXp' },
        },
      },
      {
        $group: {
          _id: '$_id.userId',
          userName: { $last: '$userName' },
          totalXp: { $sum: '$quizXp' },
          completedTests: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'userDoc',
        },
      },
      {
        $addFields: {
          fullName: {
            $ifNull: [
              { $arrayElemAt: ['$userDoc.fullName', 0] },
              '$userName',
            ],
          },
          avatarUrl: {
            $ifNull: [{ $arrayElemAt: ['$userDoc.avatarUrl', 0] }, ''],
          },
          xpTotal: '$totalXp',
        },
      },
      { $project: { userDoc: 0 } },
      { $sort: { totalXp: -1 } },
      { $limit: 20 },
    ]);
  }
}
