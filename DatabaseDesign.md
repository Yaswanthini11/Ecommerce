# E-Commerce Database Design

## Main tables

| Table | Primary key | Purpose |
|---|---|---|
| Users | UserId | Stores basic user details |
| Categories | CategoryId | Stores product categories |
| Products | ProductId | Stores product details and category reference |
| ProductImages | ImageId | Stores image URLs for products |
| Addresses | AddressId | Stores user delivery-address details |
| Carts | CartId | Stores a user's cart |
| CartItems | CartItemId | Stores products and quantities in a cart |
| Orders | OrderId | Stores order header information |
| OrderItems | OrderItemId | Stores products belonging to an order |
| Payments | PaymentId | Stores payment record details |

These tables define the database foundation only. The project does not
implement the complete cart, order, or payment workflows.

## Relationships

- One Category can have many Products.
- One Product can have many ProductImages.
- One User can have many Addresses.
- One User can have one Cart.
- One Cart can have many CartItems.
- One Product can appear in many CartItems.
- One User can have many Orders.
- One Order can have many OrderItems.
- One Product can appear in many OrderItems.
- One Order can have one Payment.

## ER diagram

```mermaid
erDiagram
    Users ||--o{ Addresses : has
    Users ||--o| Carts : owns
    Users ||--o{ Orders : places
    Categories ||--o{ Products : contains
    Products ||--o{ ProductImages : has
    Carts ||--o{ CartItems : contains
    Products ||--o{ CartItems : selected_in
    Orders ||--|{ OrderItems : contains
    Products ||--o{ OrderItems : ordered_as
    Orders ||--o| Payments : has

    Users {
        int UserId PK
        string FullName
        string Email UK
        string Phone
    }
    Categories {
        int CategoryId PK
        string Name UK
        string Description
    }
    Products {
        int ProductId PK
        string Name
        decimal Price
        int StockQuantity
        int CategoryId FK
    }
    ProductImages {
        int ImageId PK
        string ImageUrl
        int ProductId FK
    }
    Addresses {
        int AddressId PK
        string AddressLine
        string City
        string PostalCode
        int UserId FK
    }
    Carts {
        int CartId PK
        int UserId FK
    }
    CartItems {
        int CartItemId PK
        int CartId FK
        int ProductId FK
        int Quantity
    }
    Orders {
        int OrderId PK
        int UserId FK
        datetime OrderDate
        decimal TotalAmount
    }
    OrderItems {
        int OrderItemId PK
        int OrderId FK
        int ProductId FK
        int Quantity
        decimal UnitPrice
    }
    Payments {
        int PaymentId PK
        int OrderId FK
        decimal Amount
        string Status
    }
```

## Keys and constraints

- Each table has a primary key.
- Foreign keys connect related tables.
- `Users.Email` and `Categories.Name` are unique.
- Product price and order-item unit price must be non-negative.
- Stock quantity and item quantity cannot be negative; item quantity must be
  greater than zero.
- Cart has a unique UserId so a user has at most one cart in this foundation.
- Payment has a unique OrderId so an order has at most one payment record.

## Normalization notes

- **1NF:** Each column stores one value; repeating product images and order
  items are stored as separate rows.
- **2NF:** Each non-key attribute depends on its table's whole primary key.
  The design uses single-column primary keys for these entities.
- **3NF:** User, category, product, order, and payment details are separated
  into related tables so unrelated descriptive data is not repeatedly stored.

## Creating the database

EF Core Code First migrations create `EcommerceDB` and its tables. See the
root README for the exact migration commands.
