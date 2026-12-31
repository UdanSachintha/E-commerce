# Project structure

The Express API runs as one application. React builds as one client. Both group code by feature.

| Area | Backend | Frontend |
| --- | --- | --- |
| Products and categories | server/modules/catalog | client/src/features/catalog |
| Checkout preview and verification | server/modules/checkout | client/src/features/checkout |
| Order placement and status changes | server/modules/orders | client/src/features/orders |
| Notifications | server/modules/notifications | client/src/features/notifications |
| Reusable infrastructure and UI | server/shared | client/src/shared |

## Adding a feature

1. Find the owning module. Admin and customer pages for the same domain live together. Cross-feature admin routes live in server/modules/admin/routes.
2. Register HTTP routes in the module and mount new routers in server/app.js. Keep validation in middleware and HTTP responses in controllers.
3. Put reusable business operations in services. Import a service directly when another module needs it. Keep database schemas in models. Create folders only when needed.
4. In the client feature, put API requests in services using client/src/shared/services/api.js. Put state and data loading in hooks or context, UI in components and screens in pages. Register screens in client/src/App.jsx.
5. Keep app-wide layouts and route guards in client/src/layouts and client/src/routes.

For an example, follow checkoutService.js into shippingService.js. Order placement reuses checkout validation through orderPlacementService.js. Some older controllers still contain business logic that can move into services as those features change.

## Verification

Run node --test tests/*.test.js from server. Run npm run build and npm run lint from client.
