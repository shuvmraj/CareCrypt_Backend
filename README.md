# CareCrypt Backend API

A comprehensive medical history management system built with Node.js, Express, and MongoDB.

## Features

- **Role-based Authentication**: Patient, Doctor, and Admin roles
- **Medical Records Management**: Store and manage patient medical history
- **Prescription Management**: Digital prescription creation and tracking
- **File Upload Support**: Upload medical reports and documents
- **Patient Search**: Search patients by Aadhar, phone, or name
- **Admin Dashboard**: User management and system statistics
- **Security**: JWT authentication, rate limiting, and data validation

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/password` - Update password
- `PUT /api/auth/deactivate` - Deactivate account

### Patient Routes
- `GET /api/patients/profile` - Get patient profile
- `PUT /api/patients/profile` - Update patient profile
- `GET /api/patients/medical-records` - Get medical records
- `GET /api/patients/medical-records/:id` - Get specific medical record
- `GET /api/patients/prescriptions` - Get prescriptions
- `GET /api/patients/prescriptions/:id` - Get specific prescription
- `GET /api/patients/search` - Search patients (Doctor/Admin only)
- `GET /api/patients/:id` - Get patient by ID (Doctor/Admin only)

### Doctor Routes
- `GET /api/doctors/profile` - Get doctor profile
- `PUT /api/doctors/profile` - Update doctor profile
- `POST /api/doctors/medical-records` - Create medical record
- `GET /api/doctors/medical-records` - Get created medical records
- `POST /api/doctors/prescriptions` - Create prescription
- `GET /api/doctors/prescriptions` - Get created prescriptions
- `GET /api/doctors/patients/:patientId/medical-history` - Get patient medical history
- `GET /api/doctors` - Get all doctors (Admin only)

### Admin Routes
- `GET /api/admin/profile` - Get admin profile
- `PUT /api/admin/profile` - Update admin profile
- `GET /api/admin/users` - Get all users
- `GET /api/admin/patients` - Get all patients
- `GET /api/admin/doctors` - Get all doctors
- `PUT /api/admin/doctors/:id/verify` - Verify doctor
- `PUT /api/admin/patients/:id/verify` - Verify patient
- `PUT /api/admin/users/:id/deactivate` - Deactivate user
- `PUT /api/admin/users/:id/activate` - Activate user
- `GET /api/admin/statistics` - Get system statistics
- `GET /api/admin/search` - Search users

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/carecrypt
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=30d
BCRYPT_SALT_ROUNDS=12
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/gif,application/pdf,text/plain
```

3. Start the server:
```bash
# Development
npm run dev

# Production
npm start
```

## Testing with Postman

### 1. Register a Patient
```json
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "email": "patient@example.com",
  "password": "password123",
  "role": "patient",
  "userData": {
    "personalInfo": {
      "firstName": "John",
      "lastName": "Doe",
      "dateOfBirth": "1990-01-01",
      "gender": "male",
      "phone": "9876543210",
      "address": {
        "street": "123 Main St",
        "city": "Mumbai",
        "state": "Maharashtra",
        "zipCode": "400001"
      }
    },
    "medicalInfo": {
      "bloodGroup": "O+",
      "height": 175,
      "weight": 70,
      "allergies": ["Peanuts"],
      "chronicConditions": ["Diabetes"]
    },
    "identification": {
      "aadharNumber": "123456789012"
    }
  }
}
```

### 2. Register a Doctor
```json
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "email": "doctor@example.com",
  "password": "password123",
  "role": "doctor",
  "userData": {
    "personalInfo": {
      "firstName": "Dr. Jane",
      "lastName": "Smith",
      "phone": "9876543211",
      "address": {
        "street": "456 Medical St",
        "city": "Mumbai",
        "state": "Maharashtra",
        "zipCode": "400002"
      }
    },
    "professionalInfo": {
      "licenseNumber": "MH123456",
      "specialization": "Cardiology",
      "experience": 10,
      "qualifications": ["MBBS", "MD"],
      "hospital": {
        "name": "City Hospital",
        "address": "789 Hospital Ave",
        "phone": "9876543212"
      },
      "consultationFee": 500
    }
  }
}
```

### 3. Login
```json
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "patient@example.com",
  "password": "password123"
}
```

### 4. Create Medical Record (Doctor)
```json
POST http://localhost:5000/api/doctors/medical-records
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "patientId": "PATIENT_ID_HERE",
  "recordType": "consultation",
  "title": "Regular Checkup",
  "description": "Patient came for regular health checkup",
  "diagnosis": {
    "primary": "Hypertension",
    "secondary": ["High Blood Pressure"]
  },
  "symptoms": ["Headache", "Dizziness"],
  "vitalSigns": {
    "bloodPressure": {
      "systolic": 140,
      "diastolic": 90
    },
    "heartRate": 85,
    "temperature": 98.6
  },
  "treatment": {
    "medications": [
      {
        "name": "Amlodipine",
        "dosage": "5mg",
        "frequency": "Once daily",
        "duration": "30 days"
      }
    ],
    "recommendations": ["Reduce salt intake", "Regular exercise"]
  },
  "visitDate": "2024-01-15T10:00:00Z",
  "location": {
    "hospital": "City Hospital",
    "department": "Cardiology"
  }
}
```

### 5. Create Prescription (Doctor)
```json
POST http://localhost:5000/api/doctors/prescriptions
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "patientId": "PATIENT_ID_HERE",
  "medications": [
    {
      "name": "Amlodipine",
      "dosage": "5mg",
      "frequency": "Once daily",
      "duration": "30 days",
      "quantity": 30,
      "instructions": "Take with food"
    }
  ],
  "diagnosis": {
    "primary": "Hypertension"
  },
  "instructions": {
    "general": "Take medication as prescribed",
    "dietary": "Low salt diet",
    "lifestyle": "Regular exercise, stress management"
  },
  "validityPeriod": {
    "startDate": "2024-01-15T00:00:00Z",
    "endDate": "2024-02-15T00:00:00Z"
  }
}
```

## Environment Variables

- `NODE_ENV` - Environment (development/production)
- `PORT` - Server port (default: 5000)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - JWT secret key
- `JWT_EXPIRE` - JWT expiration time
- `BCRYPT_SALT_ROUNDS` - Bcrypt salt rounds
- `UPLOAD_PATH` - File upload directory
- `MAX_FILE_SIZE` - Maximum file size in bytes
- `ALLOWED_FILE_TYPES` - Comma-separated allowed file types

## Security Features

- JWT-based authentication
- Role-based access control
- Rate limiting
- Input validation
- Password hashing with bcrypt
- CORS protection
- Helmet security headers

## Database Models

- **User**: Base user authentication
- **Patient**: Patient profile and medical info
- **Doctor**: Doctor profile and professional info
- **Admin**: Admin profile and permissions
- **MedicalRecord**: Medical records and consultations
- **Prescription**: Digital prescriptions

## Error Handling

The API includes comprehensive error handling with appropriate HTTP status codes and error messages.

## License

MIT
