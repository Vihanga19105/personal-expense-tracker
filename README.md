
# SpendWise - Personal Expense Tracker

SpendWise is a responsive personal finance management web application that helps users track their income, monitor expenses, and manage their available balance through an interactive dashboard.

The application is developed using HTML, CSS, and vanilla JavaScript, with browser Local Storage for data persistence and Chart.js for data visualization.

## Features

- Add, edit, and delete income and expense transactions.
- Automatically calculate total income, expenses, and remaining balance.
- Categorize financial transactions.
- Search transactions by description or category.
- Filter transactions by income or expense.
- Visualize expenses using a dynamic doughnut chart.
- Store transaction data using browser Local Storage.
- Automatically select the current date.
- Validate user inputs.
- Responsive dashboard for desktop, tablet, and mobile devices.

## Technologies Used

- HTML5
- CSS3
- JavaScript (ES6+)
- Chart.js
- Local Storage API
- Git and GitHub

## Application Screenshot

![SpendWise Dashboard](assets/images/dashboard.png)

## Project Structure

```text
personal-expense-tracker/
├── index.html
├── style.css
├── script.js
├── README.md
├── .gitignore
└── assets/
    └── images/
        └── dashboard.png
```

## Getting Started

1. Clone or download this repository.
2. Open the project folder using Visual Studio Code.
3. Open index.html using Live Server or a web browser.
4. Start adding income and expense transactions.

An internet connection is required to load Chart.js from the CDN.

## Key Concepts Implemented

- CRUD operations
- DOM manipulation
- JavaScript arrays and objects
- Event handling
- Array methods: filter(), reduce(), find(), and forEach()
- JSON serialization and deserialization
- Browser-side data persistence
- Input validation
- Error handling
- Responsive web design
- Dynamic data visualization
- Safe rendering of user-provided text
- Integer-based currency calculations

## Data Storage

Transaction data is stored locally in the user's browser using the Local Storage API.

The application does not require a backend server or external database. Data is specific to the browser and website origin and may be lost when browser storage is cleared.

This project is intended for educational and demonstration purposes rather than storing sensitive financial information.

## Future Improvements

- Monthly expense reports
- Budget management
- Dark mode
- CSV and PDF report exports
- User authentication
- Spring Boot REST API integration
- MySQL database integration

## Author

Vihanga Pathirana

Developed as part of a personal software engineering mini-project series to improve practical frontend development and software engineering skills.
