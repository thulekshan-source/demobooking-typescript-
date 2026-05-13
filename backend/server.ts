import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose, { Schema, Document, Model } from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT: number = Number(process.env.PORT) || 5000;
const JWT_SECRET: string = process.env.JWT_SECRET ?? 'fallback_secret';
const DATABASE_URL: string = process.env.DATABASE_URL ?? '';

app.use(cors());
app.use(express.json());

// --- TYPES ---

interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: 'customer' | 'admin';
  category: string;
  createdAt: Date;
}

interface IBooking extends Document {
  name: string;
  email: string;
  date: string;
  time: string;
  service: string;
  createdAt: Date;
}

interface LocalUser {
  id: number;
  name: string;
  email: string;
  password: string;
  role: 'customer' | 'admin';
  category: string;
  createdAt: string;
}

interface LocalBooking {
  id: number;
  name: string;
  email: string;
  date: string;
  time: string;
  service: string;
  createdAt: string;
}

interface JwtPayload {
  id: string | number;
  email: string;
  role: string;
}

interface AuthRequest extends Request {
  user?: JwtPayload;
}

// --- DATABASE CONNECTION STATE ---
let isMongoConnected = false;

// --- MONGODB CONNECTION ---
mongoose.connect(DATABASE_URL, {
  serverSelectionTimeoutMS: 5000,
})
  .then(() => {
    console.log('✅ Connected to MongoDB Atlas');
    isMongoConnected = true;
  })
  .catch((err: Error) => {
    console.error('❌ MongoDB connection error:', err.message);
    console.log('⚠️ Falling back to Local JSON Storage');
    isMongoConnected = false;
  });

mongoose.connection.on('disconnected', () => {
  isMongoConnected = false;
  console.log('❌ MongoDB disconnected. Using Local Storage fallback.');
});

// --- SCHEMAS & MODELS ---
const userSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'customer' },
  category: { type: String, default: 'None' },
  createdAt: { type: Date, default: Date.now }
});

const User: Model<IUser> = mongoose.model<IUser>('User', userSchema);

const bookingSchema = new Schema<IBooking>({
  name: { type: String, required: true },
  email: { type: String, required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  service: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const Booking: Model<IBooking> = mongoose.model<IBooking>('Booking', bookingSchema);

// --- JSON STORAGE HELPERS ---
const DB_PATH = path.join(__dirname, 'db');
if (!fs.existsSync(DB_PATH)) fs.mkdirSync(DB_PATH);

function readJSON<T>(filename: string): T[] {
  const filePath = path.join(DB_PATH, filename);
  if (!fs.existsSync(filePath)) return [];
  try {
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data) as T[];
  } catch (err) {
    console.error(`Error reading ${filename}:`, err);
    return [];
  }
}

function writeJSON<T>(filename: string, data: T[]): boolean {
  const filePath = path.join(DB_PATH, filename);
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error(`Error writing ${filename}:`, err);
    return false;
  }
}

// --- AUTH MIDDLEWARE ---
const authenticate = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    res.status(401).json({ message: 'No token provided' });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// --- AUTH ROUTES ---

app.post('/api/auth/signup', async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, role, category } = req.body as {
      name: string;
      email: string;
      password: string;
      role?: string;
      category?: string;
    };

    if (isMongoConnected) {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        res.status(400).json({ message: 'User already exists' });
        return;
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const newUser = new User({
        name,
        email,
        password: hashedPassword,
        role: role ?? 'customer',
        category: category ?? 'None'
      });
      await newUser.save();
    } else {
      const users = readJSON<LocalUser>('users.json');
      if (users.find(u => u.email === email)) {
        res.status(400).json({ message: 'User already exists (Local)' });
        return;
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const newUser: LocalUser = {
        id: Date.now(),
        name,
        email,
        password: hashedPassword,
        role: (role as 'customer' | 'admin') ?? 'customer',
        category: category ?? 'None',
        createdAt: new Date().toISOString()
      };
      users.push(newUser);
      writeJSON('users.json', users);
    }

    res.status(201).json({ message: 'User created successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error during signup' });
  }
});

app.post('/api/auth/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body as { email: string; password: string };
    let user: IUser | LocalUser | null = null;

    if (isMongoConnected) {
      user = await User.findOne({ email });
    } else {
      const users = readJSON<LocalUser>('users.json');
      user = users.find(u => u.email === email) ?? null;
    }

    if (!user || !(await bcrypt.compare(password, user.password))) {
      res.status(401).json({ message: 'Invalid credentials' });
      return;
    }

    const userId = (user as IUser)._id ?? (user as LocalUser).id;
    const token = jwt.sign(
      { id: userId, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      token,
      user: { id: userId, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// --- BOOKING ROUTES ---

app.post('/api/bookings', async (req: Request, res: Response): Promise<void> => {
  try {
    if (isMongoConnected) {
      const newBooking = new Booking(req.body);
      await newBooking.save();
    } else {
      const bookings = readJSON<LocalBooking>('bookings.json');
      const newBooking: LocalBooking = {
        ...(req.body as Omit<LocalBooking, 'id' | 'createdAt'>),
        id: Date.now(),
        createdAt: new Date().toISOString()
      };
      bookings.push(newBooking);
      writeJSON('bookings.json', bookings);
    }

    res.status(201).json({ message: 'Booking received' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error saving booking' });
  }
});

app.get('/api/bookings', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    let bookings: IBooking[] | LocalBooking[];

    if (isMongoConnected) {
      if (req.user?.role === 'admin') {
        bookings = await Booking.find().sort({ createdAt: -1 });
      } else {
        bookings = await Booking.find({ email: req.user?.email }).sort({ createdAt: -1 });
      }
    } else {
      const allBookings = readJSON<LocalBooking>('bookings.json');
      if (req.user?.role === 'admin') {
        bookings = allBookings.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      } else {
        bookings = allBookings
          .filter(b => b.email === req.user?.email)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      }
    }

    res.json(bookings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching bookings' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
