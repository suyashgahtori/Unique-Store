# Unique Sports

A cricket equipment store built with Java 17, Spring Boot, and MySQL. The responsive storefront is served by Spring Boot and uses a small REST API for the catalog, checkout, and order cancellation.

## Run in IntelliJ

1. Install JDK 17+ and MySQL 8+, then create a database named `unique_sports`.
2. In IntelliJ, open this folder as a Maven project and wait for dependencies to load.
3. Set `DATABASE_USERNAME` and `DATABASE_PASSWORD` in the run configuration if your MySQL credentials differ from the local defaults.
4. Run `org.example.UniqueSportsApplication` and open [http://localhost:8080](http://localhost:8080).

The app creates/updates its tables on startup and seeds the cricket catalog. Existing sample product rows are kept so older orders can still be cancelled and their inventory restored. Set `DATABASE_URL`, `DATABASE_USERNAME`, `DATABASE_PASSWORD`, and optionally `PORT` as environment variables when deploying. The MySQL server must be reachable at `DATABASE_URL`.

## Docker

Run `docker compose up --build` to start the app and a local MySQL database. The site is available on port 8080. The compose setup uses `localdev` as a local-only database password; change it with `DATABASE_PASSWORD` before exposing the service.

## Store behavior

- Products and available inventory are stored in MySQL. Checkout uses server-side prices and locks stock rows while validating and reducing inventory.
- The shop, bag/checkout, and orders are separate views navigated within the same browser tab.
- The product collection has live search and category filters. The light/dark theme toggle in the header remembers the visitor's choice in their browser.
- The catalog includes the 19 selected products across 10 equipment categories. Product prices and stock are demonstration data.
- `WELCOME10` gives a first-time customer 10% off. The email address is used to determine whether they have completed a previous order.
- Orders support UPI, credit card, debit card, and cash on delivery as recorded payment choices. This project does not integrate a payment gateway or collect card details.
- Cancelling an order changes its status and restores inventory in the same database transaction. The storefront keeps recent order IDs in the customer's browser so they can view/cancel those orders.

For a real public deployment, add customer authentication/authorization, payment-gateway integration, and production database migration management before launch.

## Product photo credits

The local photos are copied or resized from Wikimedia Commons. Each image remains under the license stated by its source:

- Cricket bat — Arv94, [A Modern Cricket Bat](https://commons.wikimedia.org/wiki/File:A_Modern_Cricket_Bat.jpg)
- Cricket ball — Dhivya dhivi DJ, [Leather cricket ball](https://commons.wikimedia.org/wiki/File:Leather_cricket_ball.jpg)
- Batting gear — Acabashi, [Sandwich Town CC equipment](https://commons.wikimedia.org/wiki/File:Cricket_equipment_at_Sandwich_Town_CC_in_Sandwich,_Kent,_England.jpg)
- Batting gloves (cropped) — Acabashi, [Southwater CC equipment](https://commons.wikimedia.org/wiki/File:Cricket_equipment_at_Southwater_CC,_in_Southwater,_West_Sussex,_England.jpg) (CC BY-SA 4.0)
- Abdominal guard — Ralmin (edited by Simon Biber), [Cricket Abdominal Guard](https://commons.wikimedia.org/wiki/File:Cricket-Abdominal-Guard.png) (CC BY-SA 3.0; also GFDL 1.2+)
- Thigh guard — Chamal N, [Thigh Pad used in Cricket](https://commons.wikimedia.org/wiki/File:Thigh_Pad_used_in_Cricket.JPG) (CC BY-SA 3.0; also GFDL 1.2+)
- Leg guards — Acabashi, [Southwater CC equipment](https://commons.wikimedia.org/wiki/File:Cricket_equipment_at_Southwater_CC,_in_Southwater,_West_Sussex,_England.jpg)
- Helmet and hero kit — Acabashi, [Fenner's Field cricket kit](https://commons.wikimedia.org/wiki/File:Cricket_kit_at_Fenner%27s_Field_ground,_Cambridge_University_Cricket_Club,_England_01.jpg)
- Kit bag — Acabashi, [Cricket bag at Stebbing Cricket Club](https://commons.wikimedia.org/wiki/File:Cricket_bag_at_Stebbing_Cricket_Club.jpg)
- Batting pads — Zulki12, [White batting pads](https://commons.wikimedia.org/wiki/File:White_bating_pads.jpg) (CC BY-SA 4.0)
- Wicketkeeping pads — Aravind Sivaraj, [Wicketkeeping and batting pads](https://commons.wikimedia.org/wiki/File:The_wicketkeeping_and_batting_pads._(Image_has_been_cropped_for_better_representation).jpg) (CC BY-SA 3.0)
- Wicketkeeping gloves — Blnguyen, [Chris Read glove](https://commons.wikimedia.org/wiki/File:Chris_Read_glove.jpg) (CC BY-SA 3.0)
- White ball — Gpkp, [Cricket ball white (2025)](https://commons.wikimedia.org/wiki/File:Cricket_ball_white_(2025)_01.jpg) (CC BY-SA 4.0)
- Stumps and bails — Acabashi, [Bayford Cricket Club stumps and bails](https://commons.wikimedia.org/wiki/File:Bayford_Cricket_Club_stumps_and_bails,_Bayford,_Hertfordshire,_England.jpg) (CC BY-SA 4.0)
- Shoes and jerseys (cropped into separate product photos) — DesiBoy101, [Various shoes and jerseys at Blades of Glory Cricket Museum](https://commons.wikimedia.org/wiki/File:Various_shoes_and_jerseys_at_Blades_of_Glory_Cricket_Museum,_Pune.jpg) (CC BY 4.0)

Unless a license is stated above, existing Commons photos use CC BY-SA 4.0. Exact open-licensed product photos were not found for arm guards, chest guards, trousers, or tracksuits, so those products still use the nearest cricket-specific catalog imagery as placeholders. Replace those images with photos you own or have permission to use when available. Cropped derivatives retain their source image's license and attribution.
