import { DEAL_GUIDES } from "../src/lib/crazy-deals";
import type { BlogLibraryPost } from "./blog-library-types";

const content: Record<(typeof DEAL_GUIDES)[number]["slug"], Pick<BlogLibraryPost, "title" | "excerpt" | "body">> = {
  "shopify-quantity-discounts-across-variants": {
    title: "Shopify quantity discounts across variants",
    excerpt: "Set up Shopify quantity discounts across variants. Check mixed sizes, excluded colours and price breaks with a six-item T-shirt cart.",
    body: `A shopper adds three black T-shirts and three white ones. Your product page says “Buy six, save 10%.” Checkout shows full price. The first question to ask is what your store counts as six.

For Shopify quantity discounts across variants, decide whether the offer counts units of each variant separately or adds eligible units together. The same six shirts can produce two different totals.

## Which items should count together?

Write a sentence a customer can test before you touch the discount settings. For a T-shirt shop, the sentence might be “Choose any six Classic tees, in any combination of sizes and colours, and save 10% on those tees.”

That sentence makes three decisions. A medium black tee and a large white tee count together. A seventh eligible tee also earns the discount. An unrelated cap earns nothing, even if the shopper adds it to the same cart.

A print shop might want a different rule. If it costs less to produce six identical prints, a mixed order of three designs may save the shop nothing. In that case, say “Save 10% on six or more of the same design and size.” Both offers are reasonable. They need different counting rules.

## What does Shopify count by default?

The answer depends on how you built the offer. [Shopify’s B2B volume pricing guide](https://help.shopify.com/en/manual/b2b/catalogs/quantity-pricing) explains that each variant has to reach its own break. Applying a price list to every colour does not pool the colours for that B2B calculation.

For a retail promotion with one price break, look at [Shopify’s amount-off product discounts](https://help.shopify.com/en/manual/discounts/discount-types/percentage-fixed-amount). Select the eligible products or collection and set a minimum quantity. Test your exact product and variant selection. A collection broad enough to include accessories can change the result.

For several breaks with a visible product-page table, [Crazy Deals on Shopify](https://apps.shopify.com/crazy-deals) includes a volume discount table. Its listing shows a mixed-item example. Check the eligibility scope in your own offer before advertising that every size qualifies.

## How do you price the first two tiers?

Start with the amount a customer will pay at each break. Suppose every Classic tee costs ₹500. For this example, all qualifying tees get the percentage for the highest tier reached.

- **Five tees** cost ₹2,500 at the regular price.
- **Six tees** cost ₹2,700 after 10% off. The unit price is ₹450.
- **Nine tees** cost ₹4,050 at the same rate.
- **Ten tees** cost ₹4,250 after 15% off. Each tee costs ₹425.

The sixth and tenth tees each add only ₹200 to the preceding basket. Check that number against the cost of supplying one extra tee. A discount that applies to every unit also reduces the price of the items the shopper already chose.

## Which carts reveal a counting error?

Use one product with two colours and two sizes. Keep the original price identical while testing, so a variant surcharge cannot mask a counting problem. Try these carts in order and write down the expected total before opening checkout.

1. Add six identical black tees. Expect ₹2,700. If this fails, inspect the offer dates, channel and eligible products first.
2. Replace three with white tees of the same size. The total should stay at ₹2,700.
3. Change two white tees to a different size. The total should still be ₹2,700.
4. Replace one tee with a ₹300 cap. Expect ₹2,800 because five tees no longer qualify.
5. Restore six tees and keep the cap. Expect ₹3,000. Only the tees earn the discount.

If the first cart passes and the second fails, investigate how the offer groups colours. If only the fourth fails, check whether a product outside the intended collection is helping the cart qualify.

## How should you explain the offer on mobile?

Place the first break beside the size selector. A concise line such as “Mix sizes and colours across Classic tees. Six or more cost ₹450 each” gives shoppers a useful number while they choose. Keep additional restrictions close to the offer.

If people frequently ask whether sale colours count, add that answer to your [product FAQ](/tools/faq). If you want every three pieces to cost exactly ₹1,199 regardless of their original prices, consider a [fixed-price mix-and-match bundle](/blog/shopify-mix-and-match-bundles) instead.

## Frequently asked questions

### Can one product page show the offer for an entire collection?

Yes, if the discount applies across that collection. Include a link to the eligible items so shoppers can find a second style without guessing which products count.

### What if the sizes have different prices?

Show the percentage and calculate the example with the actual variant prices. A ₹600 tee costs ₹540 at 10% off. Advertising every tee at ₹450 would mislead that customer.

### Should the offer work when shoppers edit quantities in the cart?

Test both directions. Increase five to six, then reduce six to five. Compare the cart drawer, full cart and checkout after each edit. A stale subtotal in one place is a useful clue for whoever maintains your theme.

For more examples, see the [Shopify offer guides](/shopify#guides).`,
  },
  "shopify-mix-and-match-bundles": {
    title: "Shopify mix and match bundles at a fixed price",
    excerpt: "Build Shopify mix and match bundles with a fixed price. Work through an any-three offer, check the costliest combination and test stock changes.",
    body: `“Pick any three for ₹999” sounds simple until a shopper chooses three of your most expensive products. Before building Shopify mix and match bundles, price the cheapest possible box and the costliest one. One tells you whether a shopper gets a deal. The other tells you whether you can afford it.

Here is how to design a three-pack for a small tea store, from the first price check to the packing bench.

## What exactly can a customer pick?

A fixed assortment gives every shopper the same products. A mix-and-match offer lets the buyer fill the box. With a fixed price, the total stays the same across all valid selections. The first job is to define a valid selection.

Imagine three loose-leaf teas sold in 100 g pouches. Assam costs ₹350, masala chai ₹400 and Darjeeling ₹450. The customer can choose three pouches, including repeats. A sampler of all three flavours is valid. Three pouches of Darjeeling are valid too.

If you intend to ship one of each, show the exact contents and use a fixed assortment. [Shopify’s product bundle overview](https://help.shopify.com/en/manual/products/bundles) explains the different formats. A shopper building their own box needs to see the choices, the remaining spaces and the total.

## Does ₹999 work for every combination?

Calculate the range before you print a savings claim. For our example, three Assam pouches normally cost ₹1,050. A ₹999 bundle saves ₹51. Three Darjeeling pouches normally cost ₹1,350, so the same box saves ₹351. One of each costs ₹1,200 and saves ₹201.

A banner that says “Save ₹351” would overstate the benefit for most selections. “Choose any three for ₹999” is both shorter and accurate. If your storefront can calculate savings from the selected items, show that amount after the last pick.

Next, check what it costs to fill the box. Suppose the teas cost the store ₹165, ₹205 and ₹265 per pouch, and packing and delivery together cost ₹95 per box.

- **Three Assam** leave ₹409 after those costs.
- **One of each** leaves ₹269.
- **Three Darjeeling** leave ₹109.

Those figures exclude other expenses such as processing fees and returns. If ₹109 is below your target, move the premium tea into its own offer, raise the price or change the selection rules. Make any restriction visible before the first pick.

## How do you build the offer in Crazy Deals?

Open [Crazy Deals on the Shopify App Store](https://apps.shopify.com/crazy-deals) and check that your plan includes bundles. The fixed-price editor shown in the listing separates the number of items, the bundle price and the label. Use the live preview to check how those choices read together.

1. Choose the fixed-price bundle offer and start with one size.
2. Set the item count to three and the total to ₹999 for this example.
3. Name the size “Choose three 100 g pouches” so the package weight is clear.
4. Add the eligible teas and check which variants shoppers can select.
5. Verify the repeat-selection behaviour in the storefront. If the builder limits repeats, update the offer wording before launch.

A shopper who has picked two teas should know there is one space left. On mobile, try changing the first selection after filling all three spaces. A shopper should be able to correct a mistake without rebuilding the entire box.

## What happens when stock runs low?

Check the physical units the order consumes. If a shopper picks two Assam and one masala chai, the fulfilment team needs to see those quantities clearly. A single line that says “Tea trio” without the choices leaves the packer guessing.

Run a test with two units of Assam available and try to select three. Check the bundle builder, cart and checkout. Then have another test shopper take the last available pouch while the first cart is open. Record where the store asks the first shopper to choose a replacement.

Shopify documents [bundle eligibility and inventory considerations](https://help.shopify.com/en/manual/products/bundles/eligibility-and-considerations). Check how your chosen app represents the items in an actual test order before assuming the stock behaviour is identical to another bundle implementation.

## When would a quantity discount work better?

Use a quantity break when shoppers usually buy more of a familiar item and the selling price should still reflect their choices. A percentage off six pouches naturally preserves the price difference between Assam and Darjeeling.

Use a fixed box when the buying decision starts with a budget, such as a gift under ₹1,000. Compare the [mixed-variant quantity discount example](/blog/shopify-quantity-discounts-across-variants) if both formats seem suitable.

## Frequently asked questions

### What if three low-priced items cost less than the bundle?

Exclude those combinations or lower the box price. Check this again whenever individual products go on sale. A price that worked last week may be a poor deal today.

### Can a customer buy a fourth pouch?

Decide whether the extra pouch should sell separately or start another bundle. Test both the bundle builder and an ordinary product page before explaining the rule to customers.

### How should I handle a partial return?

Review the discount allocation on a test order and check the refund preview for one item. Publish a clear explanation of how your store handles incomplete sets. Avoid promising a flat one-third refund without checking the actual order.

Explore the [Shopify app and setup guides](/shopify) or [ask for help testing your theme](/shopify#install-help).`,
  },
  "shopify-buy-2-get-1-free": {
    title: "Shopify buy 2 get 1 free not working? Check the cart",
    excerpt: "Shopify buy 2 get 1 free not working? Check the third item, eligible products, repeat limits and competing codes with a simple test cart.",
    body: `The quickest way to troubleshoot a Shopify buy 2 get 1 free offer is to put **three identical eligible items** in a clean cart. Go straight to checkout without a coupon. If the price drops to the cost of two, the basic rule works. You can now isolate what changed in the shopper’s original cart.

If you still see three full-price items, start with the reward.

## Does the third item need to be in the cart?

Yes, for Shopify’s standard Buy X get Y discount the shopper must add the reward item. An automatic discount applies the price adjustment when the cart qualifies. It does not put another product into the cart. Shopify explains this distinction in its [Buy X get Y documentation](https://help.shopify.com/en/manual/discounts/discount-types/buy-x-get-y).

Imagine a sock shop selling every pair for ₹300. The intended offer is three pairs for the price of two. A shopper adds two pairs and sees a ₹600 subtotal. Nothing on that screen tells them a third pair could cost nothing. If they check out with two, the store will ship two.

Change the message beside the selector to “Add three eligible pairs. One pair becomes free at checkout.” If the third item should appear on its own, see the [automatic gift setup guide](/blog/shopify-automatic-free-gift).

## How do you set up the two sides of the deal?

For an offer that rewards the same collection, choose the eligible collection on both sides. The first side describes what the shopper pays for. The second side identifies the item that gets discounted. The common mistake is to enter three on the first side because the shopper receives three.

1. In Shopify Discounts, create a Buy X get Y discount.
2. Choose automatic application, or use a code if the campaign requires one.
3. Under the purchase requirement, choose a minimum quantity of two and select the qualifying socks.
4. Under the reward, select one eligible pair and set its discount to free.
5. Decide how many times the deal may apply per order. Check dates and customer eligibility, then save.

For a code-based offer, repeat the initial test with the code entered. If you use [Crazy Deals](https://apps.shopify.com/crazy-deals), look for the Buy X, get Y offer. Its editor shows buy quantity and free quantity separately. Use two and one respectively, and check the storefront preview before activating the promotion.

## What should happen with four, five or six items?

Make the repeat limit explicit. Assume all pairs cost ₹300, every pair qualifies, and no other discount applies. The first five quantities have the same totals whether the deal can repeat or is capped at once.

- **Two pairs** cost ₹600. There is no reward item yet.
- **Three pairs** also cost ₹600. One pair is free.
- **Four pairs** cost ₹900. The fourth is full price.
- **Five pairs** cost ₹1,200. There is still only one complete group of three.
- **Six pairs** cost ₹1,200 if the offer repeats twice, or ₹1,500 if it applies once.

When two customers report different savings, ask how many eligible units they bought. Asking how many lines appeared in their cart can give you the wrong answer. One line can represent several units.

## Why does it fail only with certain items?

Swap just one item in the working three-pair cart. Start with a different size of the same sock, then another style in the collection, then a sale item. Check the product or variant selection on both sides of the discount each time.

If a shopper buys two regular pairs and expects a premium pair for free, verify whether that premium pair is an eligible reward. Test a mixed-price cart before naming a specific free item in the campaign. A qualifying collection and a reward collection can have different membership.

## Why does a welcome code change the result?

Compare three checkouts with the same products. Run the promotion alone, then the welcome code alone, then both together. Record which discount names appear and the final merchandise total. Shopify’s [discount combination rules](https://help.shopify.com/en/manual/discounts/discount-combinations) explain how eligibility and discount classes affect the result.

If your store offers either a free ₹300 pair or 10% off a ₹900 order, a shopper may reasonably prefer the free pair. Do not advertise an additional 10% unless the combined checkout actually applies it. A short note beside the offer can save a support conversation.

## Frequently asked questions

### Is buy two, get one free the same as 33% off?

Only approximately, and only for a complete group of three equally priced items. In our four-pair example the saving is ₹300 on ₹1,200, or 25%.

### What should support ask for?

Ask for the item names, sizes, quantities, discount code and a screenshot of the order summary with personal details hidden. Rebuild that basket before changing a store-wide promotion.

### Can I run the offer for one day?

Check the store time zone, start time and end time. Give any [countdown on the product page](/tools/countdown) the same deadline. A timer reaching zero should coincide with the promotion ending.

Use the [Shopify offer guides](/shopify#guides) to compare BOGO with fixed-price packs and free gifts.`,
  },
  "shopify-automatic-free-gift": {
    title: "How to add an automatic free gift on Shopify",
    excerpt: "Add an automatic free gift on Shopify, choose the right purchase threshold and test gift removal, repeat orders and out-of-stock rewards.",
    body: `A customer spends ₹1,500 on skincare and qualifies for a free travel cleanser. They tap checkout without visiting the cleanser page. Will the warehouse know to pack it?

For an automatic free gift on Shopify, two things need to happen. The gift must appear in the order, and the qualifying shopper must pay nothing for it. Test those two outcomes separately.

## Should shoppers choose a gift or receive one automatically?

Let shoppers choose when the reward comes in different shades, sizes or scents. A customer who wants an unscented sample may leave a scented one unused. Show the available choices and make the selected item visible in the cart.

An automatic gift makes sense when there is one clear reward, such as a pouch that fits every item in the collection. It saves an extra product search and gives fulfilment staff a specific item to pick.

Shopify’s standard [Buy X get Y discount](https://help.shopify.com/en/manual/discounts/discount-types/buy-x-get-y) can discount a gift the shopper adds. For automatic placement, [Crazy Deals by Glowfinch](https://apps.shopify.com/crazy-deals) lists gift offers that add the reward to the cart. Check which plan includes the gift behaviour you need.

## What should count towards the gift?

Define the qualifying products, minimum spend, reward and maximum number of gifts in a single line. For this example, the store promises one 30 ml cleanser when the shopper spends ₹1,500 on eligible full-size skincare. Accessories and the cleanser itself are excluded.

A customer buys a ₹900 moisturiser, a ₹500 serum and a ₹250 headband. The basket contains ₹1,650 of merchandise, but only ₹1,400 qualifies. A message saying “Spend ₹100 more on full-size skincare for your cleanser” is more useful than repeating the ₹1,500 headline.

If you use Shopify’s built-in discount, check its rules for eligible products and other discounts. If you use an app, confirm which subtotal its gift rule uses. Never assume a store-wide discount, a product-specific offer and a shipping goal all count the same amount.

## How do you prepare the gift in Crazy Deals?

Begin with an item the warehouse can identify. Give the 30 ml cleanser its own recognisable SKU, confirm it has stock and check that its picture distinguishes it from the full-size bottle. A shopper should be able to recognise the gift on a small screen.

1. Open the gift offer in Crazy Deals and choose the intended reward variant.
2. Set the eligible items and the spend requirement supported by your offer.
3. Check whether the rule adds the gift automatically and how many units it can award.
4. Preview the cart message. Include the product, size and eligibility condition.
5. Add the offer to a test storefront and compare the cart, checkout and resulting test order.

Keep the item’s normal selling price intact if you also sell it separately. A shopper who buys a second cleanser should see what that additional unit costs. Test that case before running the offer.

## What happens when someone removes a product?

Start just above the threshold, then remove enough qualifying merchandise to fall below it. The important question is what the shopper is about to pay. Look for a gift that remains in the cart at full price without a clear explanation.

Use this short acceptance test for the example campaign.

- [ ] At ₹1,499 of eligible skincare, the cart has no automatic gift.
- [ ] At ₹1,500, exactly one 30 ml cleanser appears and costs ₹0 at checkout.
- [ ] At ₹3,000, the order still receives one gift if the campaign is capped at one.
- [ ] After a page refresh, the cart contains no duplicate reward.
- [ ] After dropping below ₹1,500, the shopper can continue without paying for an unwanted item.
- [ ] After the shopper removes the gift, the cart remains usable.

Test the normal cart and any express purchase button you promote. If one path skips the gift, tell shoppers how to claim it or change the campaign before advertising automatic delivery.

## How much stock should you reserve?

Estimate the number of eligible orders during the promotion. Suppose the store expects 40 qualifying orders a day for five days. At one gift per order it needs 200 samples. If there are 140 on the shelf, shorten the campaign, secure more stock or make the limit visible.

Try an out-of-stock reward in a test store. Decide who will pause the offer and remove the [announcement banner](/tools/popup) when the last sample goes. Check scheduled emails as well. An old campaign link can continue sending shoppers to an expired promise.

## Frequently asked questions

### What if customers already have the gift in their cart?

Test a basket containing a paid cleanser before it qualifies. Check whether the existing unit receives a discount or another unit appears. Make the paid and free quantities easy to distinguish.

### Can a free gift and free shipping work together?

They can have separate eligibility rules. Check a discounted cart with a real delivery destination. The [shipping bar troubleshooting guide](/blog/shopify-free-shipping-bar) shows how to isolate a mismatch.

### How do I know whether the gift was worth offering?

Compare qualifying orders, sample costs and repeat purchases with a comparable period. Count the gifts actually shipped. Customers who already planned to spend above the threshold also receive a sample, so their orders alone do not prove the offer changed behaviour.

See [Crazy Deals setup options](/shopify) to choose a promotion for your next campaign.`,
  },
  "shopify-free-shipping-bar": {
    title: "Shopify free shipping bar wrong after a discount?",
    excerpt: "Fix a Shopify free shipping bar that disagrees with checkout after a discount. Compare cart subtotals, delivery zones and coupon timing.",
    body: `Your Shopify free shipping bar says “You’ve unlocked free delivery.” The customer enters a welcome code, types their address and sees ₹79 for shipping. Where did the promise break?

Start with the basket that failed. Keep the products and address unchanged, remove the code and compare the two checkouts. This tells you whether to investigate the discount calculation or the delivery options first.

## Which subtotal does the progress bar use?

A progress bar shows how far the shopper is from a target. The calculation is simple. Subtract the eligible merchandise amount from the goal and stop at zero. The difficult part is deciding which merchandise amount the store actually uses.

Suppose a shop offers free standard delivery at ₹1,000 and a shopper has ₹1,080 of products. A 10% welcome code takes ₹108 off, leaving ₹972.

- A bar using the original ₹1,080 shows the goal as complete.
- A bar using the discounted ₹972 shows ₹28 remaining.
- A delivery rule based on a different set of eligible items may produce a third result.

The two bars can do their arithmetic correctly and still disagree. Decide which amount matters by testing the delivery option that the store actually offers to this customer. Write down the subtotal displayed immediately before the shipping choices appear.

## Why might a ₹28 add-on still leave a gap?

If the same 10% discount applies to the added item, the customer keeps only 90% of its listed price towards the discounted threshold. Adding a ₹28 item to the original ₹1,080 brings the new total to ₹1,108 before the code and ₹997.20 afterwards.

In this example, the smallest whole-rupee addition that clears the threshold is ₹32. The new discounted amount is ₹1,000.80. If an accessory is excluded from the coupon but still counts for shipping, a ₹28 accessory might be enough.

This is why “₹28 remaining after discounts” can be more accurate than “Add this ₹28 item for free shipping.” Run the recommendation through checkout before using a specific product as the solution.

## How do you match a Crazy Deals goal to the store?

First identify the mechanism that makes shipping free. A shipping rate with a minimum order value and a shipping discount are different configurations. In [Shopify’s shipping rate settings](https://help.shopify.com/en/manual/fulfillment/setup/shipping-rates/setting-up-shipping-rates), check the delivery zone, rate name, conditions and shipping profile. If you are using a promotion, review that discount’s eligibility too.

The [Crazy Deals listing](https://apps.shopify.com/crazy-deals) shows a shipping goal editor with a field for the amount the goal uses. Its screenshot illustrates a cart value before discounts. Confirm the basis in your own offer and compare it with your checkout test. Do not change a working delivery rate just to make the bar look complete.

If your code is entered only at checkout, the cart may have no way to know about it yet. In that situation, use wording such as “Free standard shipping on eligible orders of ₹1,000 after discounts.” Keep the condition visible near the progress bar.

## How can you tell whether the address is the problem?

Run a second test with the coupon removed. Keep the same qualifying products and change only the delivery postcode. Compare the names of the rates available. A shopper who qualifies for free standard shipping can still see a charge for express delivery.

Next, add a bulky product that ships separately. If the rate changes, inspect the shipping profiles associated with the original items and the bulky product. Shopify can combine rates from multiple profiles. A bar based on the entire cart may miss a restriction on one group of items.

Record the exact difference for support. “Free standard delivery disappears when the ceramic planter is added to a tea order” gives the team something concrete to reproduce.

## Which checks belong in your launch routine?

Use a test address inside the intended delivery zone. Try the following baskets in both the mini cart and full cart, then continue to checkout. Refresh the page once to separate a display that failed to update from a rule that calculated a different amount.

1. Start ₹1 below the threshold with no code.
2. Reach the threshold exactly and check the standard rate.
3. Apply a percentage coupon that takes the subtotal below the threshold.
4. Add another eligible item and check the new balance.
5. Remove the item and make sure the previous success message disappears.
6. Repeat with a different shipping zone or a product that ships separately.

For overlapping campaigns, [Shopify’s discount combination guide](https://help.shopify.com/en/manual/discounts/discount-combinations) explains the calculation sequence. If the threshold itself needs work, use our separate guide to [choosing a free shipping threshold](/blog/how-to-set-a-free-shipping-threshold).

## Frequently asked questions

### Should a bar promise free express shipping too?

Only if that delivery method qualifies. Include “standard” in the message when that is the rate covered by your offer.

### Why is the full cart correct but the cart drawer wrong?

The two surfaces may update at different times. Change the quantity without reloading the page, close the drawer and reopen it. If a refresh fixes the amount, ask your theme developer to check how the drawer updates after cart changes.

### What should I send when asking for help?

Include the products, quantities, test code, shipping zone, expected rate and two screenshots with personal details removed. Share the relevant theme name and whether the error occurs on mobile, desktop or both.

[Request Shopify setup help](/shopify#install-help) if the same basket still produces different results.`,
  },
};

export const SHOPIFY_POSTS: BlogLibraryPost[] = DEAL_GUIDES.map(({ slug, image }) => ({
  slug,
  ...content[slug],
  coverImage: "/crazy-deals/" + image + ".jpg",
  publishedAt: "2026-12-15T00:00:00.000Z",
}));

