# Component Registry

## Base UI Components (components/ui/)
| Component | Status | Description |
|-----------|--------|-------------|
| Button | MVP | Primary/secondary/ghost variants, loading state |
| Input | MVP | Text input with label, error state |
| Textarea | MVP | Multi-line text input with error state |
| Select | MVP | Dropdown with options |
| Dialog | MVP | Modal dialog (Radix) |
| Toast | MVP | Toast notification (react-hot-toast) |
| Avatar | MVP | User avatar with fallback initials |
| Badge | MVP | Status/label badge |
| Card | MVP | Content card container |
| Skeleton | MVP | Loading skeleton placeholder |
| Tabs | MVP | Tab navigation (Radix) |
| Rating | MVP | Star rating display + input |
| Pagination | MVP | Page navigation |

## Feature Components (components/[feature]/)

### Auth (features/auth/)
| Component | Status | Description |
|-----------|--------|-------------|
| LoginForm | MVP | Email/password + Google OAuth |
| SignupForm | MVP | Registration form |
| AuthGuard | MVP | Wrapper that redirects unauthenticated users |
| ProfileForm | MVP | Edit profile (name, bio, avatar, links) |

### Products (features/products/)
| Component | Status | Description |
|-----------|--------|-------------|
| ProductCard | MVP | Card for product listings (name, tagline, hero, stats) |
| ProductGrid | MVP | Grid layout for product cards |
| ProductForm | MVP | Create/edit product form |
| ProductHero | MVP | Hero image section on product page |
| ProductMeta | MVP | Product name, tagline, creator info, pricing badge |
| ProductStats | MVP | View/upvote/comment/feedback counts |
| ScreenshotGallery | MVP | Image gallery with lightbox |
| PricingBadge | MVP | Free/Freemium/Paid badge |

### Feedback (features/feedback/)
| Component | Status | Description |
|-----------|--------|-------------|
| FeedbackForm | MVP | Structured feedback form (loved, didnt_work, suggestion, rating) |
| FeedbackList | MVP | List of feedback with user avatars |
| FeedbackItem | MVP | Single feedback display |
| RatingDisplay | MVP | Read-only star rating |

### Interactions (features/interactions/)
| Component | Status | Description |
|-----------|--------|-------------|
| UpvoteButton | MVP | Toggle upvote with count |
| BookmarkButton | MVP | Toggle bookmark |
| CommentSection | MVP | Comment list + submit form |
| CommentItem | MVP | Single comment with reply capability |
| ShareButton | MVP | Copy link to clipboard with count |
| ReportButton | MVP | Report product dialog |

### Dashboard (features/dashboard/)
| Component | Status | Description |
|-----------|--------|-------------|
| DashboardLayout | MVP | Dashboard layout with sidebar navigation |
| StatsCards | MVP | View/upvote/comment/feedback stat cards |
| ProductsTable | MVP | Creator's product list with edit/unpublish |
| FeedbackInbox | MVP | Feedback list for creator |
| NotificationBell | MVP | Bell icon with unread count, dropdown |
| NotificationList | MVP | Notification items list |

### Home (features/home/)
| Component | Status | Description |
|-----------|--------|-------------|
| TrendingSection | MVP | Top 5 trending products (last 24h) |
| NewLaunchesSection | MVP | Latest products with pagination |
| CategoryTabs | MVP | Browse by category tab bar |
| CategoryFilter | MVP | Category selector for browse |

### Layout
| Component | Status | Description |
|-----------|--------|-------------|
| Navbar | MVP | Main navigation (logo, links, auth state) |
| Footer | MVP | Site footer |
| MobileNav | MVP | Mobile hamburger menu |
| SearchBar | Phase 2 | Search input with autocomplete |
| ThemeToggle | Phase 2 | Dark/light mode toggle |

## Page Templates
| Route | Component | Status |
|-------|-----------|--------|
| / | HomePage | MVP |
| /products/[slug] | ProductPage | MVP |
| /submit | SubmitPage | MVP |
| /edit/[slug] | EditPage | MVP |
| /dashboard | DashboardPage | MVP |
| /profile/[username] | ProfilePage | MVP |
| /category/[slug] | CategoryPage | MVP |
| /login | LoginPage | MVP |
| /signup | SignupPage | MVP |
