# Abdul Manan · Shopify Theme Developer

A static portfolio built in HTML, CSS, and vanilla JavaScript. It includes project filters, a product variant demo, a persistent demo cart, a free-shipping progress bar, and a contact draft form.

## Preview

Open `index.html` in a browser or run `python3 -m http.server 8000` from this folder and open `http://localhost:8000`. Serving over HTTP on localhost enables browser features such as secure clipboard access.

## GitHub Pages

For the root Pages address of the AbdulManan38 account, use a public repository named `AbdulManan38.github.io`. Commit all files to `main`. In the repository, open **Settings → Pages**, choose **Deploy from a branch**, select **main → /(root)**, and save. Once the deployment succeeds, use the URL displayed on the Pages settings screen.

## Update the portfolio

- Edit project links and biography in `index.html`.
- Edit design and responsive layout in `style.css`.
- Edit demo variants and the shipping threshold in `app.js`. Prices are stored in USD cents.
- To change the contact address, update `data-email` on `#contact-form` and the direct email link in `index.html`. The form opens the visitor’s email app and also offers a copyable draft.
