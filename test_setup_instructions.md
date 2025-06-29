# 🧪 STACKS Test Suite Setup Instructions

## 📋 What This Test Suite Covers

### Backend Tests (`server/__tests__/`)
- ✅ **Health Endpoint** - Server status and monitoring
- ✅ **Analysis Endpoint** - Repository analysis functionality
- ✅ **Recommendations Endpoint** - AI-powered suggestions
- ✅ **Error Handling** - Graceful failure scenarios
- ✅ **Data Validation** - Input/output validation

### Frontend Tests (`src/__tests__/`)
- ✅ **App Component** - Main application flow
- ✅ **Repository Analysis** - Analysis display and interaction
- ✅ **Dashboard Component** - Repository management UI
- ✅ **User Authentication** - GitHub auth flow
- ✅ **Error States** - Frontend error handling

## 🛠️ Installation Steps

### 1. Install Test Dependencies
```bash
npm install --save-dev jest @types/jest ts-jest supertest @types/supertest
npm install --save-dev @testing-library/react @testing-library/jest-dom vitest jsdom
npm install --save-dev @testing-library/user-event @vitest/coverage-v8 babel-jest
```

### 2. Create Configuration Files

**Create `jest.config.js`** (Backend testing):
```bash
touch jest.config.js
# Copy content from Jest Configuration artifact
```

**Create `vitest.config.ts`** (Frontend testing):
```bash
touch vitest.config.ts
# Copy content from Vitest Configuration artifact
```

**Create `src/setupTests.ts`** (Frontend test setup):
```bash
mkdir -p src
touch src/setupTests.ts
# Copy content from Frontend Test Setup artifact
```

**Create `server/setupTests.js`** (Backend test setup):
```bash
mkdir -p server
touch server/setupTests.js
# Copy content from Backend Test Setup artifact
```

### 3. Create Test Directories
```bash
mkdir -p server/__tests__
mkdir -p src/__tests__/components
```

### 4. Copy Test Files

**Backend Tests:**
```bash
# Copy to server/__tests__/
- health.test.js
- analyze.test.js  
- recommendations.test.js
```

**Frontend Tests:**
```bash
# Copy to src/__tests__/
- App.test.tsx
- RepositoryAnalysis.test.tsx

# Copy to src/__tests__/components/
- Dashboard.test.tsx
```

### 5. Update package.json Scripts
Add the test scripts from the Package.json Test Scripts artifact.

### 6. Make Test Runner Executable
```bash
touch run-tests.sh
chmod +x run-tests.sh
# Copy content from Test Runner Script artifact
```

## 🚀 Running Tests

### Option 1: Complete Test Suite
```bash
npm test
# OR
./run-tests.sh
```

### Option 2: Individual Test Types
```bash
# Backend only
npm run test:backend

# Frontend only  
npm run test:frontend

# Watch mode (auto-rerun on changes)
npm run test:watch

# With coverage
npm run test:coverage
```

### Option 3: Specific Test Categories
```bash
# Backend only
./run-tests.sh --backend-only

# Frontend only
./run-tests.sh --frontend-only

# Coverage only
./run-tests.sh --coverage-only

# Linting only
./run-tests.sh --lint-only
```

## 📊 What Each Test Validates

### Backend API Tests
- **Health Check** - Server responds correctly
- **Analysis Flow** - Repository analysis completes
- **Data Structure** - API returns expected format
- **Error Handling** - Invalid inputs handled gracefully
- **Performance** - Response times under limits

### Frontend Component Tests
- **Rendering** - Components display correctly
- **User Interaction** - Buttons, forms, navigation work
- **State Management** - Data flows properly
- **Error States** - Failures display user-friendly messages
- **Integration** - Components work together

### Test Coverage Goals
- **Backend**: 80%+ coverage of API endpoints
- **Frontend**: 70%+ coverage of critical user flows
- **Integration**: End-to-end user scenarios work

## 🐛 Troubleshooting

### Common Issues

**"Cannot find module" errors:**
```bash
npm install  # Reinstall dependencies
```

**TypeScript compilation errors:**
```bash
npx tsc --noEmit  # Check for syntax errors first
```

**Tests timing out:**
```bash
# Increase timeout in jest.config.js:
testTimeout: 30000  # 30 seconds
```

**Mock issues:**
```bash
# Clear mocks between tests (already configured in setupTests)
vi.clearAllMocks()  # Frontend
jest.clearAllMocks()  # Backend
```

### Environment Setup
Make sure you have:
- ✅ Node.js 18+
- ✅ `.env` file with required variables
- ✅ All dependencies installed

## 📈 Test Results

### Successful Test Run Should Show:
```
✅ Backend tests: PASSED (15 tests)
✅ Frontend tests: PASSED (23 tests)  
✅ Coverage: Backend 85%+, Frontend 75%+
🎉 ALL TESTS PASSED!
```

### Coverage Reports Available In:
- `coverage/backend/` - Backend test coverage
- `coverage/` - Frontend test coverage

## 🎯 Next Steps After Setup

1. **Run the complete test suite** to verify everything works
2. **Check coverage reports** to identify areas needing more tests
3. **Set up CI/CD** to run tests automatically on commits
4. **Add more tests** for edge cases and new features

Your STACKS application now has comprehensive test coverage! 🚀