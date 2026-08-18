import { injectable, inject } from 'tsyringe';
import { IUserRepository } from '../../../domain/repositories/IUserRepository';
import { IBcryptService } from '../../../infrastructure/auth/BcryptService';
import { LoginDTO, AuthResponseDTO } from '../../dto/AuthDTO';
import { IJwtService } from '../../../infrastructure/auth/JwtService';

@injectable()
export class LoginUseCase {
  constructor(
    @inject('IUserRepository') private userRepository: IUserRepository,
    @inject('IBcryptService') private bcryptService: IBcryptService,
    @inject('IJwtService') private jwtService: IJwtService
  ) {}

  async execute(data: LoginDTO): Promise<AuthResponseDTO> {
    // Rechercher l'utilisateur par email
    const user = await this.userRepository.findByEmail(data.email.toLowerCase());
    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Vérifier le mot de passe
    const isValid = await this.bcryptService.compare(data.password, user.passwordHash);
    if (!isValid) {
      throw new Error('Invalid credentials');
    }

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