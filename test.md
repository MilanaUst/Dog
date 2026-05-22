# Testing Documentation for "Dog Kennel Portal" Project

## Overview
Project testing focuses on the backend and utilizes modern tools to ensure code quality and API correctness.

## Technology Stack
- **Jest**: The primary framework for running tests and writing assertions.
- **Supertest**: A library for testing HTTP requests to the API.
- **mongodb-memory-server**: A temporary in-memory MongoDB database, ensuring test isolation and no impact on the main database.

## Test Structure
All tests are located in the `backend/tests/` directory.

### 1. Authentication (`auth.test.js`)
Verifies core security and user management mechanisms:
- **Health Check**: Checking API availability.
- **Registration**: Successful creation of a new user and preventing duplicate emails.
- **Authorization**: System login with password verification and JWT token issuance.

### 2. Kennels (`kennels.test.js`)
Tests kennel management logic:
- **Creation**: Available only to users with the `owner` role. Regular users receive a 403 error.
- **Display**: By default, only approved kennels are returned.

### 3. Puppies (`puppies.test.js`)
Verifies the lifecycle of puppy advertisements:
- **CRUD Operations**: Creation, updating, and deletion of puppies by the kennel owner.
- **Security**: Prohibition of editing or deleting puppy data by users who are not owners of the corresponding kennel.
- **Filtering**: Searching for puppies by breed.

### 4. Reviews (`reviews.test.js`)
Tests the rating system:
- **Leaving a Review**: Authorized users can leave reviews for kennels.
- **Rating**: Automatic recalculation of the kennel's average rating when a new review is added.
- **Data Retrieval**: Viewing all reviews for a specific kennel.

### 5. Middleware (`middleware.test.js`)
Unit tests for middleware handlers:
- **authMiddleware**: Checking for the presence and validity of the JWT token.
- **roleMiddleware**: Access control based on user roles (user, owner, moderator, admin).

## Running Tests
To run all tests, execute the command in the `backend` directory:

```bash
npm test
```

The command uses the `--runInBand` flag to ensure tests run sequentially, which is important when working with an in-memory database.

## Coverage
The project is configured to generate code coverage reports. Results can be found in the `backend/coverage/` directory.
