#!/bin/bash
# run-tests.sh - Complete test runner for STACKS application

echo "🧪 STACKS Test Suite Runner"
echo "=========================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Check if Node.js is installed and version is correct
check_node_version() {
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed. Please install Node.js 18+ first."
        exit 1
    fi
    
    NODE_VERSION=$(node -v | cut -c 2- | cut -d. -f1)
    if [ "$NODE_VERSION" -lt 18 ]; then
        print_error "Node.js version 18+ is required. Current version: $(node -v)"
        exit 1
    fi
    
    print_success "Node.js version check passed: $(node -v)"
}

# Install dependencies if needed
install_dependencies() {
    print_status "Checking dependencies..."
    
    if [ ! -d "node_modules" ]; then
        print_status "Installing dependencies..."
        npm install
        if [ $? -ne 0 ]; then
            print_error "Failed to install dependencies"
            exit 1
        fi
        print_success "Dependencies installed successfully"
    else
        print_success "Dependencies already installed"
    fi
}

# Run linting
run_lint() {
    print_status "Running ESLint..."
    npm run lint
    if [ $? -eq 0 ]; then
        print_success "Linting passed"
    else
        print_warning "Linting issues found (continuing with tests)"
    fi
}

# Run TypeScript compilation check
check_typescript() {
    print_status "Checking TypeScript compilation..."
    npx tsc --noEmit
    if [ $? -eq 0 ]; then
        print_success "TypeScript compilation check passed"
    else
        print_error "TypeScript compilation errors found"
        exit 1
    fi
}

# Run backend tests
run_backend_tests() {
    print_status "Running backend tests..."
    npm run test:backend
    if [ $? -eq 0 ]; then
        print_success "Backend tests passed"
        return 0
    else
        print_error "Backend tests failed"
        return 1
    fi
}

# Run frontend tests
run_frontend_tests() {
    print_status "Running frontend tests..."
    npm run test:frontend
    if [ $? -eq 0 ]; then
        print_success "Frontend tests passed"
        return 0
    else
        print_error "Frontend tests failed"
        return 1
    fi
}

# Run coverage report
run_coverage() {
    print_status "Generating test coverage report..."
    npm run test:coverage
    if [ $? -eq 0 ]; then
        print_success "Coverage report generated"
        print_status "Coverage reports available in:"
        print_status "  - Backend: coverage/backend/"
        print_status "  - Frontend: coverage/"
    else
        print_warning "Coverage generation had issues"
    fi
}

# Main execution
main() {
    echo ""
    print_status "Starting comprehensive test suite..."
    echo ""
    
    # Pre-flight checks
    check_node_version
    install_dependencies
    
    # Code quality checks
    echo ""
    print_status "=== CODE QUALITY CHECKS ==="
    run_lint
    check_typescript
    
    # Test execution
    echo ""
    print_status "=== RUNNING TESTS ==="
    
    BACKEND_RESULT=0
    FRONTEND_RESULT=0
    
    run_backend_tests
    BACKEND_RESULT=$?
    
    echo ""
    
    run_frontend_tests
    FRONTEND_RESULT=$?
    
    # Coverage report
    echo ""
    print_status "=== COVERAGE REPORT ==="
    run_coverage
    
    # Final summary
    echo ""
    print_status "=== TEST SUMMARY ==="
    
    if [ $BACKEND_RESULT -eq 0 ]; then
        print_success "✅ Backend tests: PASSED"
    else
        print_error "❌ Backend tests: FAILED"
    fi
    
    if [ $FRONTEND_RESULT -eq 0 ]; then
        print_success "✅ Frontend tests: PASSED"
    else
        print_error "❌ Frontend tests: FAILED"
    fi
    
    if [ $BACKEND_RESULT -eq 0 ] && [ $FRONTEND_RESULT -eq 0 ]; then
        echo ""
        print_success "🎉 ALL TESTS PASSED! Your STACKS application is working correctly."
        echo ""
        print_status "Next steps:"
        print_status "  1. Run 'npm run dev' to start the application"
        print_status "  2. Visit http://localhost:5173 to use STACKS"
        print_status "  3. Check coverage reports for areas to improve"
        exit 0
    else
        echo ""
        print_error "❌ Some tests failed. Please review the output above and fix the issues."
        exit 1
    fi
}

# Handle command line arguments
case "${1:-}" in
    --backend-only)
        print_status "Running backend tests only..."
        check_node_version
        install_dependencies
        run_backend_tests
        exit $?
        ;;
    --frontend-only)
        print_status "Running frontend tests only..."
        check_node_version
        install_dependencies
        run_frontend_tests
        exit $?
        ;;
    --coverage-only)
        print_status "Running coverage report only..."
        check_node_version
        install_dependencies
        run_coverage
        exit $?
        ;;
    --lint-only)
        print_status "Running linting only..."
        check_node_version
        install_dependencies
        run_lint
        exit $?
        ;;
    --help|-h)
        echo "STACKS Test Runner"
        echo ""
        echo "Usage: $0 [option]"
        echo ""
        echo "Options:"
        echo "  (no args)       Run complete test suite"
        echo "  --backend-only  Run only backend tests"
        echo "  --frontend-only Run only frontend tests"
        echo "  --coverage-only Generate coverage report only"
        echo "  --lint-only     Run linting only"
        echo "  --help, -h      Show this help message"
        echo ""
        exit 0
        ;;
    *)
        # Run full test suite
        main
        ;;
esac