import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import compression from 'compression';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 8080;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(helmet());
app.use(compression());
app.use(morgan('dev'));
app.use(express.static(path.join(__dirname, 'public')));

async function getSchool(req, res, next){
  try {
    let schoolId = req.query.schoolId || req.headers['x-school-id'] || 'safalta-0001';
    const school = await prisma.school.findUnique({ where: { id: schoolId }});
    if(!school){
      return res.status(404).send('School not found. Try ?schoolId=safalta-0001');
    }
    req.school = school;
    next();
  } catch (e) { next(e); }
}

app.get('/', getSchool, async (req, res, next) => {
  try {
    const { id } = req.school;
    const [studentsCount, invoices, latestStudents] = await Promise.all([
      prisma.student.count({ where: { schoolId: id } }),
      prisma.invoice.findMany({ where: { schoolId: id }, orderBy: { createdAt: 'desc' }, take: 5 }),
      prisma.student.findMany({ where: { schoolId: id }, orderBy: { createdAt: 'desc' }, take: 5 })
    ]);
    const agg = await prisma.invoice.aggregate({ where: { schoolId: id, status: { in: ['issued','partial'] } }, _sum:{ totalAmount: true }});
    const totalDue = agg._sum.totalAmount || 0;
    res.render('dashboard', { school: req.school, stats: { studentsCount, totalDue }, invoices, latestStudents });
  } catch (e) { next(e); }
});

app.get('/students', getSchool, async (req, res, next) => {
  try {
    const students = await prisma.student.findMany({ where: { schoolId: req.school.id }, orderBy: { createdAt: 'desc' } });
    res.render('students', { school: req.school, students });
  } catch (e) { next(e); }
});

app.post('/students', getSchool, async (req, res, next) => {
  try {
    const { name, admissionNo } = req.body;
    if(!name || !admissionNo) return res.status(400).send('name and admissionNo required');
    await prisma.student.create({ data: { name, admissionNo, schoolId: req.school.id }});
    res.redirect('/students?schoolId=' + req.school.id);
  } catch (e) { next(e); }
});

app.get('/invoices', getSchool, async (req, res, next) => {
  try {
    const invoices = await prisma.invoice.findMany({ where: { schoolId: req.school.id }, include: { items: true, student: true }, orderBy: { createdAt: 'desc' } });
    res.render('invoices', { school: req.school, invoices });
  } catch (e) { next(e); }
});

app.get('/health', (req, res) => res.json({ ok: true }));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send('Internal Server Error');
});

app.listen(PORT, () => console.log('Server running on :' + PORT));
