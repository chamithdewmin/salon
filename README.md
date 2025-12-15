# Salon Magical - React Admin Dashboard

A modern React-based admin dashboard for salon management, converted from the original JavaFX application.

## Features

- **Login System** - Admin and Staff role-based authentication
- **Cashier** - Process payments and manage transactions
- **Appointments** - Schedule and manage customer appointments
- **Services** - Manage salon services and pricing
- **Staff Management** - Add, update, and manage staff members
- **Staff Salary** - Calculate staff salaries based on income
- **Expenses** - Track salon expenses
- **Loyalty Customers** - View and manage customer loyalty program
- **SMS Sender** - Send SMS notifications to customers
- **Reports** - Generate sales, income, and expense reports

## Tech Stack

- **React 18** - UI library
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **Axios** - HTTP client for API calls
- **CSS3** - Styling (no CSS frameworks)

## Getting Started

### Prerequisites

- Node.js 16+ and npm/yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to `http://localhost:3000`

### Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Project Structure

```
salon-magical-react/
├── public/
│   └── images/          # Static images
├── src/
│   ├── components/      # React components
│   │   ├── Cashier.jsx
│   │   ├── Appointments.jsx
│   │   ├── Services.jsx
│   │   ├── StaffManagement.jsx
│   │   ├── StaffSalary.jsx
│   │   ├── Expenses.jsx
│   │   ├── LoyaltyCustomers.jsx
│   │   ├── SmsSender.jsx
│   │   ├── Reports.jsx
│   │   ├── Sidebar.jsx
│   │   └── StaffSidebar.jsx
│   ├── pages/           # Page components
│   │   ├── Login.jsx
│   │   ├── AdminDashboard.jsx
│   │   └── StaffDashboard.jsx
│   ├── context/         # React Context
│   │   └── AuthContext.jsx
│   ├── services/        # API services
│   │   └── api.js
│   ├── styles/          # CSS files
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## Default Login Credentials

- **Admin**: username: `admin`, password: `123`
- **Staff**: username: `user`, password: `123`

## API Integration

The project includes a service layer in `src/services/api.js` that provides functions for all database operations. Currently, these are placeholders that need to be connected to your backend API.

To connect to your backend:

1. Update the `API_BASE_URL` in `src/services/api.js`
2. Implement the actual API endpoints in your backend
3. Uncomment the API calls in the components

## Backend Requirements

You'll need to create a backend API (Node.js, Java Spring Boot, etc.) that provides endpoints for:

- `/api/services` - CRUD operations for services
- `/api/staff` - CRUD operations for staff
- `/api/customers` - Customer management
- `/api/appointments` - Appointment management
- `/api/sales` - Sales/payment processing
- `/api/expenses` - Expense management
- `/api/income` - Income tracking
- `/api/reports` - Report generation
- `/api/sms/send` - SMS sending

## Database Schema

The application expects a MySQL database with tables for:
- `service` - Salon services
- `staff` - Staff members
- `customer` - Customer information
- `appointment` - Appointments
- `sales` - Sales transactions
- `expense` - Expenses
- `income` - Income records

## Development Notes

- All components use functional components with React Hooks
- CSS is written in separate files (no CSS-in-JS)
- The project uses JavaScript (not TypeScript) as requested
- Images are stored in `public/images/` and can be referenced directly

## License

© Copyright by LOGOZO
