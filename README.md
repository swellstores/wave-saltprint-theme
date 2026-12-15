# Saltprint

Saltprint is a free storefront theme for **Wave**, the Swell storefront app with a visual editor and an AI agent. It is a gallery theme for artists, photographers, print shops, ceramicists and makers: every work hangs whole on a quiet wall, never cropped, with a wall label in small, precise type, so the interface steps back and the work speaks.

![Saltprint on a desktop screen](assets/preview.png)

- Listing copy (the Swell Theme Store page): [`DESCRIPTION.md`](DESCRIPTION.md)
- The installable theme app: [`app/`](app)

## Using it

1. Install Saltprint from the Swell Theme Store. It is free.
2. Customize it in the Wave editor: click any section or line of text to change it, set fonts, colors, spacing and Saltprint's own settings in the Theme tab, or ask the AI agent for a change in plain words.
3. Publish when it's ready. Until then every change stays a draft.

Saltprint reads the store's own Swell data (products with attributes such as Artist, Medium, Dimensions and Edition size and their sizes as a Size option, categories with one per artist under an Artists category, menus, content pages, the blog and store details), so set those up in the Swell dashboard first. Shoppers check out on Swell's hosted checkout.

## What's inside

Saltprint changes the store's look and adds the pages an art store needs: artists, commissions, exhibitions and the studio. Its own sections:

- `featured_work`: the home page opening: one work hung large on a quiet wall, its wall label beside it (artist, title, the attributes you pick, edition and price) and a link to it, or your own photo in its place
- `gallery_grid`: works whole at their own shape, each with a wall label and a red dot once sold, hung as a wall, a salon hang or columns, 2 to 5 across, with an optional mat; on collection and search pages, the count, sort, folded filters, search box and pages
- `artwork_details`: the work's page: the work on a quiet wall that stays in view, with Zoom and its other photos, beside a column of blocks (artist, title, wall label, sold notice, price, options, add-ons, the button, Pairs with, the description and details)
- `wall_view`: the work at true size on a wall, your room photo or a drawn wall with a person for scale, each size to pick beside it with its price
- `artist_index`: the artists (the subcategories of a category, Artists by default) as portraits or a large index of names
- `artist_profile`: an artist's page, from their category: portrait, name, number of works and the description, its headed parts (Statement, Exhibitions, CV) folded under it
- `collection_intro`: a category's opening: the trail, its name, number of works, description and subcategory links, with its photo beside if you choose
- `installation_view`: a photo of works in a room with a pin on each work, opening a small card to add or choose it
- `studio_note`: a note from the studio, taken from a content page (About by default): its title, opening paragraphs and a photo, with a signature and a link to the page
- `process_story`: how the work is made, as numbered photo steps, with a link to a journal post
- `exhibition_list`: the exhibitions and events you list, grouped as on now, coming up and past by year
- `commission_request`: how a commission works, step by step, with availability and a price guide; a button that opens an email with your questions written in (or a page you choose), the store's phone, and an optional deposit product to add to the cart

Its own blocks fill the work's page: the artist, the wall label (the attributes you pick, the size in both centimeters and inches, the edition and ticked facts such as Signed), the sold notice (the red dot and Ask about similar work), add-ons, service lines, About the work, the details table and a sizes and framing guide.

Its own templates are home, product, collection, search, not found and password, an Artist page template for artists' categories, plus Artists, Commissions, Contact, Exhibitions and Studio page layouts; its own Header group holds the announcement bar and the header, and its own Footer group a footer in columns with an email sign-up and payment icons. Its theme settings (`theme/config/settings_content.json`) cover: a sticky header; the wall labels (the attributes that name the artist and the edition size, and those under the title on cards); the cards' second photo on hover, swatches and add button; the work's page (the size in both units, the quantity box and Ask about similar work on a sold work); what happens after adding to the cart; Powered by Swell. Its colors, fonts (Source Serif 4 and Archivo) and style choices are in `theme/config/settings.json`.

## How it's built

Saltprint is built on Swell's shared theme core, like every Wave theme. The core provides the sections every theme has (header, footer, cart, account, search, blog, policies and the rest) and Store text, and every theme must show a Header and a Footer group on every page; Saltprint adds its own sections, templates, settings and design over it. `app/` is the assembled theme, built from the core and the files here; change Saltprint's own files and rebuild it, never edit `app/` by hand.

How a section is written, the repository layout and how a theme is assembled are the same for every theme on the core: see the README of [Tide](https://github.com/swellstores/wave-tide-theme), Swell's first free theme.

## License

Saltprint is open source under the MIT license (`LICENSE`).
