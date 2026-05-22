# DogBreedersHub - Dog Kennel Portal

## Project Description

DogBreedersHub is a full-featured website for finding and buying puppies from verified kennels. The site is built based on prototypes and includes:

- **Home Page** with kennel search by country, breed, and class
- **Kennel Profiles** with information about breeders and their dogs
- **Detailed Puppy Pages** with pedigree and medical information
- **Authentication System** with roles: user, kennel owner, moderator
- **Personal Dashboards** for different user types

## Site Structure

```
DogBreedersHub/
├── index.html                 # Home Page
├── accounts/
│   ├── login.html            # Login Page
│   └── register.html         # Kennel Registration
├── kennels/
│   └── kennel-1.html         # Kennel Alpha Profile
├── puppies/
│   └── puppy-1.html          # Puppy Max Page
└── dashboards/
    ├── user-dashboard.html       # User Dashboard
    ├── owner-dashboard.html      # Owner Dashboard
    └── moderator-dashboard.html  # Moderator Panel
```

## Running the Site

### Local Server (Recommended)

1. Ensure you have Python installed
2. Open a command prompt in the project folder
3. Start the server:
   ```bash
   python -m http.server 8000
   ```
4. Open your browser and go to: `http://localhost:8000`

### Direct File Opening

You can open HTML files directly in your browser, but some features (navigation) may not work correctly.

## Functionality

### For Visitors:
- Search kennels using filters
- View kennel profiles
- View puppy information
- Registration and login

### For Kennel Owners:
- Manage kennel profile
- Add new puppies
- View statistics
- Communicate with buyers

### For Moderators:
- Verify new kennels
- Review complaints
- Content management
- View platform statistics

## Technologies

- **HTML5** - page structure
- **CSS3** - styling and responsive design
- **Vanilla JavaScript** - interactivity and logic

## Features

- Fully responsive design
- Modern interface with smooth animations
- Mock data for demonstrating functionality
- Local authentication system (demo)
- Modal windows for additional information

## Demo Accounts

### Login:
- **User**: maria@example.com (role: user)
- **Owner**: owner@kennelalpha.de (role: owner)
- **Moderator**: moderator@dogbreedershub.ru (role: moderator)

Password for all accounts: any (demo)

## Development

The project was created based on the provided prototypes with the addition of:
- Navigation between pages
- Responsive design
- Interactive elements
- Authentication system
- Additional pages and functionality

## Author

Created using GitHub Copilot
