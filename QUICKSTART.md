# Quick Start Guide

Get the Real Estate API up and running in 5 minutes!

## 🚀 Quick Start with Docker

1. **Clone and navigate to the project:**
```bash
cd real-estate-api
```

2. **Copy environment file and run npm install:**
```bash
cp env.example .env
```

```bash
npm install
```


3. **Start all services:**
```bash
docker-compose up -d
```

4. **Run database migrations:**
```bash
docker-compose exec app npx prisma migrate dev
```

5. **Seed the database (optional):**
```bash
docker-compose exec app npm run prisma:seed
```

6. **Test the API:**
```bash
curl http://localhost:3000/health
```

That's it! The API is running at `http://localhost:3000`

## 📝 Test Credentials (after seeding)

- **Admin**: `admin@realestate.com` / `Admin1234!`
- **Agent**: `agent@realestate.com` / `Agent1234!`
- **User**: `user@realestate.com` / `User1234!`

## 🧪 Quick Test

1. **Register a new user:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "name": "Test User",
    "password": "Test1234!",
    "phone": "08012345678"
  }'
```

2. **Login:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test1234!"
  }'
```

3. **Get properties:**
```bash
curl http://localhost:3000/api/properties
```

## 🛠️ Local Development Setup

If you prefer running locally without Docker:

1. **Install dependencies:**
```bash
npm install
```

2. **Set up databases:**
   - Start PostgreSQL, MongoDB, and Redis
   - Update `.env` with your database credentials

3. **Run migrations:**
```bash
npx prisma migrate dev
npx prisma generate
```

4. **Start the server:**
```bash
npm run dev
```

## 📚 Next Steps

- Read the full [README.md](./README.md) for detailed documentation
- Explore the API endpoints using the examples in the README
- Check out the test files in `src/tests/`
- Review the TypeORM and Sequelize examples in `src/examples/`

## 🐛 Troubleshooting

**Port already in use:**
- Change the PORT in `.env` or stop the conflicting service

**Database connection errors:**
- Ensure PostgreSQL, MongoDB, and Redis are running
- Check your `.env` configuration

**Prisma errors:**
- Run `npx prisma generate` to regenerate the Prisma client
- Run `npx prisma migrate dev` to apply migrations

## 💡 Tips

- Use Prisma Studio to view your data: `npx prisma studio`
- Check logs: `docker-compose logs -f app`
- View API documentation in the README.md

Happy coding! 🎉

