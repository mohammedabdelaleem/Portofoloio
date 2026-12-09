import type { Project } from '../types/project';

/**
 * ADD / EDIT / REMOVE projects here. The UI reads only this array.
 * Filters are computed from `category` and `technologies`, so a new project
 * shows up under the right filters automatically.
 *
 * Content below is taken from your CV. Fields marked TODO are still missing.
 */
export const projects: Project[] = [
  {
    id: 1,
    title: 'Wegoo – Social Media Platform',
    description:
      'A social network for sharing posts and stories, with friend requests, follows, reactions, live notifications and an admin moderation area.',
    category: ['Backend', 'MVC', 'Full-Stack'],
    technologies: [
      'C#',
      'ASP.NET Core MVC',
      'Entity Framework Core',
      'SQL Server',
      'SignalR',
      'ASP.NET Core Identity',
      'AJAX',
      'Bootstrap',
    ],
    image: null, // TODO: add /images/projects/wegoo.png
    githubUrl: null, // TODO: add the Wegoo repository URL
    liveUrl: null,
    featured: true,
    overview:
      'Members share posts and stories, connect through friend requests and follows, and react with likes, comments and favourites. A separate admin area handles moderation. Built on ASP.NET Core MVC (.NET 9).',
    features: [
      'Sign-up with email confirmation, password reset, account lockout and role-based admin access',
      'Google, GitHub and Facebook sign-in using ASP.NET Core Identity',
      'Post creation, editing, soft deletion, privacy toggling and image upload',
      'Hashtag parsing that keeps many-to-many links and usage counts in step when a post is edited',
      'Persisted and live notifications with SignalR for reactions, comments, friend activity and new content',
      '24-hour stories using time-based filtering, AJAX and partial-view updates',
      'Report-based moderation: posts are hidden at five reports for admins to review, remove or dismiss',
    ],
    architecture: [
      'Friendships, follows and reactions modeled in EF Core, with unique indexes on likes and favourites',
      'Friend-request processing wrapped in a database transaction',
      'Grouped unread-count queries and concurrent notification delivery to friends',
    ],
  },
  {
    id: 2,
    title: 'Vollo Booking Management System',
    description:
      'A villa reservation system where guests check availability, book and pay online, and admins run daily operations.',
    category: ['Backend', 'MVC', 'Full-Stack'],
    technologies: [
      'C#',
      'ASP.NET Core MVC',
      'Entity Framework Core',
      'SQL Server',
      'ASP.NET Core Identity',
      'Stripe Checkout',
      'Rotativa',
      'ApexCharts',
    ],
    image: null, // TODO: add /images/projects/vollo-booking.png
    githubUrl: null, // TODO: add the Vollo repository URL
    liveUrl: null,
    featured: true,
    overview:
      'Guests check availability by date and number of nights, book and pay online, and track their bookings, while admins manage villas, rooms and day-to-day operations. Built on ASP.NET Core MVC (.NET 9).',
    features: [
      'Room-allocation logic that checks every night of the requested stay against approved and checked-in bookings',
      'Stripe Checkout payments with server-side session verification before a booking is approved',
      'Booking lifecycle: pending, approved, checked in, completed, cancelled',
      'Admin management for villas, rooms, amenities, images, users and roles',
      'Dashboard charts for bookings and customers, plus downloadable PDF villa brochures',
    ],
    architecture: [
      'Solution split into Domain, Application, Infrastructure and web projects',
      'Data access through the Repository and Unit of Work patterns',
      'Pending booking saved first, then payment verified on the server before approval',
      'Actual check-in and check-out times recorded through admin-only actions',
    ],
  },
  {
    id: 3,
    title: 'LapShop.MVC – E-commerce Application',
    description:
      'An online laptop store covering browsing, product details, cart, Stripe checkout, order history and a full admin back office.',
    category: ['Backend', 'MVC', 'API', 'Full-Stack'],
    technologies: [
      'C#',
      'ASP.NET Core MVC',
      'Entity Framework Core',
      'SQL Server',
      'ASP.NET Core Identity',
      'Stripe',
      'Mapster',
      'REST API',
    ],
    image: null, // TODO: add /images/projects/lapshop.png
    githubUrl: null, // TODO: add the LapShop repository URL
    liveUrl: null,
    featured: true,
    overview:
      'Shoppers browse categories, product details, image galleries and related items, then check out and review their order history. Admins manage the catalog and the order workflow. Built on ASP.NET Core MVC (.NET 9).',
    features: [
      'Per-user shopping cart persisted in cookies, with quantity updates, item removal and total recalculation',
      'Stripe Checkout with server-side payment status verification',
      'Automated Stripe refunds when an admin cancels a paid order',
      'Admin tools for products, categories, multiple product images, sliders, content pages, settings, users and roles',
      'Order workflow covering processing, shipping with tracking details and cancellation',
      'REST endpoints for product data alongside the server-rendered MVC interface',
    ],
    architecture: [
      'Invoice header and line items saved in a single database transaction',
      'EF Core mappings to SQL views for catalog and sales data',
      'Mapster for object mapping between entities and view models',
    ],
  },
  {
    id: 4,
    title: 'CommitmentProg.MVC – Daily Commitments System',
    description:
      'An Arabic right-to-left system for preparing, reviewing and printing each day’s commitments and duty officers.',
    category: ['Backend', 'MVC', 'Full-Stack'],
    technologies: [
      'C#',
      'ASP.NET Core MVC',
      'Entity Framework Core',
      'SQL Server',
      'ASP.NET Core Identity',
      'JavaScript',
      'Bootstrap',
    ],
    image: null, // TODO: add /images/projects/commitmentprog.png
    githubUrl: null, // TODO: add the CommitmentProg repository URL
    liveUrl: null,
    featured: true,
    overview:
      'Built during military service for a real organizational need: a single place where planners prepare, review and print each day’s commitments and the officers responsible. The responsible leader was very satisfied with the result. Built on ASP.NET Core MVC (.NET 9) with an Arabic RTL interface.',
    features: [
      'Daily plans recording senior and duty officers, with commitments that hold time, type (internal or external), priority, location, attendance notes and participating branches',
      'Monthly duty scheduling with bulk creation of daily plans from the schedule',
      'Calendar navigation, dashboard search and print views that can hide selected commitments',
      'Automatic draft saving in browser local storage so unfinished plans can be recovered',
      'Admin and planner roles, with user administration, password reset, account locking and forced sign-out',
    ],
    architecture: [
      'Many-to-many link between commitments and branches modeled in EF Core',
      'Unique date constraint on duty schedules',
      'Role-restricted pages for admins and planners',
    ],
  },
  {
    id: 6,
    title: 'Survey Basket API',
    description:
      'A RESTful survey and polling API with JWT authentication, permission-based access control, vote analytics and background jobs.',
    category: ['Backend', 'API'],
    technologies: [
      'C#',
      'ASP.NET Core Web API',
      'Entity Framework Core',
      'SQL Server',
      'ASP.NET Core Identity',
      'JWT',
      'Hangfire',
      'FluentValidation',
      'Mapster',
      'Serilog',
      'Scalar',
      'HybridCache',
    ],
    image: null, // TODO: add /images/projects/surveybasket.png
    githubUrl: 'https://github.com/mohammedabdelaleem/SurveyBasket',
    liveUrl: null,
    featured: true,
    overview:
      'An API for creating, publishing and answering polls. Admins build polls with questions and answers, users vote once per poll, and result endpoints report the votes. Built on ASP.NET Core Web API (.NET 9) with SQL Server.',
    features: [
      'JWT access tokens with refresh tokens, email confirmation, forgot and reset password, and profile and change-password endpoints',
      'Permission-based authorization through a custom HasPermission attribute, with role and user management endpoints',
      'Poll management with publish toggling, JSON Patch partial updates, and questions with answer options',
      'Result endpoints for raw votes, votes per day and votes per question',
      'Hangfire background jobs for new-poll notification emails and a daily recurring job, with a dashboard protected by basic authentication',
      'Rate limiting with per-IP and per-user fixed-window policies and a concurrency limiter',
      'Pagination, sorting and searching on list endpoints',
      'API versioning, OpenAPI documentation with Scalar, and health checks for SQL Server, Hangfire and the mail provider',
    ],
    architecture: [
      'Result pattern with typed errors for predictable responses, plus a global exception handler returning ProblemDetails',
      'FluentValidation auto-validation on request contracts and Mapster for object mapping',
      'Code-first EF Core migrations, one configuration class per entity, and auditable entities',
      'HybridCache for frequently read question lists and Serilog for structured logging',
      'CORS limited to specific origins',
    ],
  },
  {
    id: 5,
    title: 'Tickify',
    description: 'Project details coming soon.',
    category: [],
    technologies: [],
    image: null, // TODO: add /images/projects/tickify.png
    githubUrl: null, // TODO: add the Tickify repository URL
    liveUrl: null,
    placeholder: true,
    // TODO: fill in description, category, technologies, overview, features and
    // architecture, then remove `placeholder: true`.
  },
];
