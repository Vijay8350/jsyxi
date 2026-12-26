// Seller details are set by the operator. invoice.gstin always belongs to the buyer.
export function sellerSnapshot() {
  return {
    sellerName: process.env.BILLING_SELLER_NAME?.trim() || "jsyxi",
    sellerAddress: process.env.BILLING_SELLER_ADDRESS?.trim() || null,
    sellerGstin: process.env.BILLING_SELLER_GSTIN?.trim().toUpperCase() || null,
    sellerEmail: process.env.BILLING_SELLER_EMAIL?.trim() || process.env.CONTACT_EMAIL?.trim() || "support@jsyxi.com",
  };
}

export type PartySnapshot = {
  buyerName: string | null;
  gstin: string | null;
  sellerName: string | null;
  sellerAddress: string | null;
  sellerGstin: string | null;
  sellerEmail: string | null;
};

export function invoiceParties(invoice: PartySnapshot, workspaceName: string) {
  return {
    buyer: { name: invoice.buyerName || workspaceName, gstin: invoice.gstin },
    seller: {
      name: invoice.sellerName || "jsyxi",
      address: invoice.sellerAddress,
      gstin: invoice.sellerGstin,
      email: invoice.sellerEmail,
    },
  };
}
