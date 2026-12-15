import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { Model } from 'mongoose';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User, UserDocument } from './schema/user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async create(dto: CreateUserDto) {
    const email = dto.email.trim().toLowerCase();
    const exists = await this.userModel.exists({ email });
    if (exists) {
      throw new ConflictException('Bu e-poçt ünvanı artıq qeydiyyatdan keçib');
    }
    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const created = await this.userModel.create({
      ...dto,
      email,
      password: hashedPassword,
    });
    const obj = created.toObject();
    delete (obj as Partial<User>).password;
    return obj;
  }

  async findByEmailWithPassword(email: string) {
    return this.userModel
      .findOne({ email: email.trim().toLowerCase() })
      .select('+password')
      .exec();
  }

  async findById(id: string) {
    const user = await this.userModel.findById(id).lean();
    if (!user) throw new NotFoundException('İstifadəçi tapılmadı');
    return user;
  }

  async findAll() {
    return this.userModel.find().sort({ createdAt: -1 }).lean();
  }

  async updateProfile(id: string, dto: UpdateUserDto) {
    const updated = await this.userModel
      .findByIdAndUpdate(id, { $set: dto }, { new: true })
      .lean();
    if (!updated) throw new NotFoundException('İstifadəçi tapılmadı');
    return updated;
  }

  async toggleStatus(id: string, isActive: boolean) {
    const updated = await this.userModel
      .findByIdAndUpdate(id, { $set: { isActive } }, { new: true })
      .lean();
    if (!updated) throw new NotFoundException('İstifadəçi tapılmadı');
    return updated;
  }
}
