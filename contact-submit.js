// Contact delivery for the GitHub Pages portfolio.
export const recipient = "ranaabdulmanan3826@gmail.com";
export const emailComposeUrl = "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(recipient);
export const contactAction = "https://formsubmit.co/" + recipient;
export const contactEndpoint = "https://formsubmit.co/ajax/" + recipient;
export const contactPrivacy = "Your details are processed by FormSubmit and used only to respond to your inquiry.";

export async function sendPortfolioInquiry(formData, fetchImpl = fetch) {
  if (String(formData.get("_honey") || formData.get("_gotcha") || "").trim()) {
    throw new Error("Unable to submit your message. Please email me directly.");
  }
  // Only send the expected fields; do not expose data in URLs or browser storage.
  const payload = {};
  for (const field of ["name", "email", "phone", "store", "service", "budget", "message"]) {
    payload[field] = String(formData.get(field) || "").trim();
  }
  if (!payload.name || !payload.email || !payload.service || !payload.budget || payload.message.length < 20) {
    throw new Error("Please complete all required fields and provide at least 20 characters in your message.");
  }
  Object.assign(payload, {
    _subject: "New portfolio inquiry",
    _template: "table",
    _url: "https://abdulmanan38.github.io/#contact"
  });
  // Use a simple URL-encoded POST, as in FormSubmit’s documented jQuery example.
  // Unlike JSON, this does not require an extra cross-origin OPTIONS request.
  const body = new URLSearchParams(payload);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60000);
  try {
    const response = await fetchImpl(contactEndpoint, {
      method: "POST",
      headers: { "Accept": "application/json" },
      credentials: "omit",
      body,
      signal: controller.signal
    });
    const result = await response.json().catch(error => {
      if (error?.name === "AbortError") throw error;
      return null;
    });
    // FormSubmit can return a 200 status even when its JSON reports an error.
    const message = typeof result?.message === "string" ? result.message : "";
    if (/activat|actived|confirm your (form|email)/i.test(message)) {
      throw new Error("The contact form is awaiting email activation. Please email me directly in the meantime.");
    }
    if (!response.ok || (result?.success !== true && result?.success !== "true")) {
      throw new Error("Your message could not be submitted. Please try again or email me directly.");
    }
    return true;
  } catch (error) {
    if (error?.name === "AbortError") {
      throw new Error("The contact service is taking too long to respond. Your message may have been received. Please email me directly before retrying.");
    }
    if (error instanceof TypeError) {
      throw new Error("Unable to connect to the contact service. Please check your connection or email me directly.");
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
