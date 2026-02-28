require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const Assignment = require('../models/Assignment');

const assignments = [
  {
    title: 'Basic Employee Selection',
    description: 'Practice using SELECT with WHERE clause to filter employee records.',
    difficulty: 'Beginner',
    question:
      'Write a SQL query to retrieve the first name, last name, and department of all employees who work in the "Engineering" department.',
    tags: ['SELECT', 'WHERE'],
    sampleTables: [
      {
        tableName: 'employees',
        columns: [
          { name: 'id', type: 'INTEGER' },
          { name: 'first_name', type: 'VARCHAR(50)' },
          { name: 'last_name', type: 'VARCHAR(50)' },
          { name: 'department', type: 'VARCHAR(50)' },
          { name: 'salary', type: 'NUMERIC' },
          { name: 'hire_date', type: 'DATE' },
        ],
        rows: [
          [1, 'Alice', 'Johnson', 'Engineering', 85000, '2020-03-15'],
          [2, 'Bob', 'Smith', 'Marketing', 62000, '2019-07-01'],
          [3, 'Carol', 'Williams', 'Engineering', 92000, '2018-11-20'],
          [4, 'David', 'Brown', 'HR', 55000, '2021-01-10'],
          [5, 'Eve', 'Davis', 'Engineering', 78000, '2022-06-05'],
          [6, 'Frank', 'Miller', 'Marketing', 68000, '2020-09-15'],
        ],
      },
    ],
  },
  {
    title: 'Product Sales Analysis',
    description: 'Use aggregation functions to analyze product sales data.',
    difficulty: 'Beginner',
    question:
      'Find the total revenue (quantity * price) for each product category. Return the category name and total revenue, ordered by total revenue from highest to lowest.',
    tags: ['GROUP BY', 'SUM', 'ORDER BY'],
    sampleTables: [
      {
        tableName: 'products',
        columns: [
          { name: 'id', type: 'INTEGER' },
          { name: 'name', type: 'VARCHAR(100)' },
          { name: 'category', type: 'VARCHAR(50)' },
          { name: 'price', type: 'NUMERIC' },
        ],
        rows: [
          [1, 'Laptop Pro', 'Electronics', 1299.99],
          [2, 'Coffee Maker', 'Appliances', 89.99],
          [3, 'Wireless Mouse', 'Electronics', 29.99],
          [4, 'Blender', 'Appliances', 59.99],
          [5, 'Monitor 4K', 'Electronics', 399.99],
          [6, 'Toaster', 'Appliances', 39.99],
        ],
      },
      {
        tableName: 'sales',
        columns: [
          { name: 'id', type: 'INTEGER' },
          { name: 'product_id', type: 'INTEGER' },
          { name: 'quantity', type: 'INTEGER' },
          { name: 'sale_date', type: 'DATE' },
        ],
        rows: [
          [1, 1, 5, '2024-01-10'],
          [2, 2, 12, '2024-01-11'],
          [3, 3, 30, '2024-01-12'],
          [4, 4, 8, '2024-01-13'],
          [5, 5, 7, '2024-01-14'],
          [6, 6, 15, '2024-01-15'],
          [7, 1, 3, '2024-01-16'],
          [8, 3, 20, '2024-01-17'],
        ],
      },
    ],
  },
  {
    title: 'Customer Order Join',
    description: 'Practice INNER JOIN to combine customer and order information.',
    difficulty: 'Intermediate',
    question:
      'Write a query to list every order along with the customer\'s full name and email. Show: order_id, customer full name (as "customer_name"), customer email, order date, and order total. Only include orders with a total greater than $100.',
    tags: ['JOIN', 'WHERE', 'CONCAT'],
    sampleTables: [
      {
        tableName: 'customers',
        columns: [
          { name: 'id', type: 'INTEGER' },
          { name: 'first_name', type: 'VARCHAR(50)' },
          { name: 'last_name', type: 'VARCHAR(50)' },
          { name: 'email', type: 'VARCHAR(100)' },
          { name: 'city', type: 'VARCHAR(50)' },
        ],
        rows: [
          [1, 'Sarah', 'Connor', 'sarah.connor@email.com', 'New York'],
          [2, 'John', 'Doe', 'john.doe@email.com', 'Los Angeles'],
          [3, 'Jane', 'Smith', 'jane.smith@email.com', 'Chicago'],
          [4, 'Mike', 'Johnson', 'mike.j@email.com', 'Houston'],
        ],
      },
      {
        tableName: 'orders',
        columns: [
          { name: 'id', type: 'INTEGER' },
          { name: 'customer_id', type: 'INTEGER' },
          { name: 'order_date', type: 'DATE' },
          { name: 'total', type: 'NUMERIC' },
          { name: 'status', type: 'VARCHAR(20)' },
        ],
        rows: [
          [1, 1, '2024-01-05', 250.00, 'completed'],
          [2, 1, '2024-01-20', 89.50, 'completed'],
          [3, 2, '2024-01-08', 430.75, 'completed'],
          [4, 3, '2024-01-15', 65.00, 'pending'],
          [5, 4, '2024-01-22', 180.00, 'completed'],
          [6, 2, '2024-01-25', 95.00, 'cancelled'],
        ],
      },
    ],
  },
  {
    title: 'Department Statistics',
    description: 'Use GROUP BY with HAVING to filter aggregated results.',
    difficulty: 'Intermediate',
    question:
      'Find all departments that have more than 2 employees AND an average salary above $65,000. Return the department name, employee count, and average salary (rounded to 2 decimal places), ordered by average salary descending.',
    tags: ['GROUP BY', 'HAVING', 'AVG', 'COUNT'],
    sampleTables: [
      {
        tableName: 'employees',
        columns: [
          { name: 'id', type: 'INTEGER' },
          { name: 'name', type: 'VARCHAR(100)' },
          { name: 'department', type: 'VARCHAR(50)' },
          { name: 'salary', type: 'NUMERIC' },
          { name: 'years_experience', type: 'INTEGER' },
        ],
        rows: [
          [1, 'Alice Park', 'Engineering', 95000, 5],
          [2, 'Bob Lee', 'Engineering', 88000, 4],
          [3, 'Carol White', 'Engineering', 72000, 2],
          [4, 'Dan Brown', 'Marketing', 58000, 3],
          [5, 'Eva Green', 'Marketing', 64000, 4],
          [6, 'Frank Black', 'Marketing', 71000, 6],
          [7, 'Grace Stone', 'HR', 52000, 2],
          [8, 'Henry Adams', 'HR', 48000, 1],
          [9, 'Iris West', 'Finance', 82000, 7],
          [10, 'Jack Fox', 'Finance', 79000, 5],
          [11, 'Karen Bell', 'Finance', 91000, 8],
        ],
      },
    ],
  },
  {
    title: 'Top Students by Score',
    description: 'Use subqueries and ranking to identify high performers.',
    difficulty: 'Advanced',
    question:
      'For each course, find the student who achieved the highest score. Return: course_name, student_name, and their score. If there is a tie for highest score in a course, include all tied students. Order by course_name alphabetically.',
    tags: ['Subquery', 'JOIN', 'MAX', 'GROUP BY'],
    sampleTables: [
      {
        tableName: 'students',
        columns: [
          { name: 'id', type: 'INTEGER' },
          { name: 'name', type: 'VARCHAR(100)' },
          { name: 'enrollment_year', type: 'INTEGER' },
        ],
        rows: [
          [1, 'Aarav Shah', 2022],
          [2, 'Priya Patel', 2021],
          [3, 'Ravi Kumar', 2023],
          [4, 'Sneha Mehta', 2022],
          [5, 'Arjun Nair', 2021],
        ],
      },
      {
        tableName: 'courses',
        columns: [
          { name: 'id', type: 'INTEGER' },
          { name: 'name', type: 'VARCHAR(100)' },
          { name: 'instructor', type: 'VARCHAR(100)' },
        ],
        rows: [
          [1, 'Database Systems', 'Dr. Sharma'],
          [2, 'Web Development', 'Prof. Gupta'],
          [3, 'Algorithms', 'Dr. Singh'],
        ],
      },
      {
        tableName: 'scores',
        columns: [
          { name: 'student_id', type: 'INTEGER' },
          { name: 'course_id', type: 'INTEGER' },
          { name: 'score', type: 'NUMERIC' },
          { name: 'exam_date', type: 'DATE' },
        ],
        rows: [
          [1, 1, 92, '2024-03-15'],
          [2, 1, 88, '2024-03-15'],
          [3, 1, 92, '2024-03-15'],
          [4, 2, 95, '2024-03-16'],
          [5, 2, 87, '2024-03-16'],
          [1, 2, 90, '2024-03-16'],
          [2, 3, 78, '2024-03-17'],
          [3, 3, 84, '2024-03-17'],
          [4, 3, 91, '2024-03-17'],
          [5, 1, 85, '2024-03-15'],
        ],
      },
    ],
  },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ Connected to MongoDB');

  await Assignment.deleteMany({});
  console.log('🗑️  Cleared existing assignments');

  const inserted = await Assignment.insertMany(assignments);
  console.log(`✅ Seeded ${inserted.length} assignments`);

  await mongoose.disconnect();
  console.log('👋 Disconnected from MongoDB');
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err.message);
  process.exit(1);
});
