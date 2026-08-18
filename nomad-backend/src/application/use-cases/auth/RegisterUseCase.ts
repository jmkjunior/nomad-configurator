import { injectable, inject } from 'tsyringe';
import { IUserRepository } from '../../../domain/repositories/IUserRepository';
import { IBcryptService } from '../../../infrastructure/auth/BcryptService';
import { RegisterDTO, AuthResponseDTO } from '../../dto/AuthDTO';
import { IJwtService } from '../../../infrastructure/auth/JwtService';

@injectable()
export class RegisterUseCase {
  constructor(
    @inject('IUserRepository') private userRepository: IUserRepository,
    @inject('IBcryptService') private bcryptService: IBcryptService,
    @inject('IJwtService') private jwtService: IJwtService
  ) {}

  async execute(data: RegisterDTO): Promise<AuthResponseDTO> {
    // Vérifier si l'utilisateur existe déjà
    const existingUser = await this.userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new Error('User already exists');
    }

    // Hasher le mot de passe
    const hashedPassword = await this.bcryptService.hash(data.password);

    // Créer l'utilisateur
    const user = await this.userRepository.create({
      email: data.email.toLowerCase(),
      name: data.name,
      passwordHash: hashedPassword,
      role: 'USER',
    });

    // Générer le token JWT
    const token = this.jwtService.generateToken({ userId: user.id, email: user.email });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }
}