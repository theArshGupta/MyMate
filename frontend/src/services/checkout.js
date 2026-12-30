export async function checkout(order) {
  if (!window.Razorpay)
    await new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = resolve;
      script.onerror = () => reject(Error("Could not load Razorpay Checkout"));
      document.head.appendChild(script);
    });
  return new Promise((resolve, reject) => {
    const instance = new window.Razorpay({
      ...order,
      name: "MyMate · Test mode",
      handler: resolve,
      modal: {
        ondismiss: () =>
          reject(
            Error("Checkout closed. Retry within the reservation window."),
          ),
      },
    });
    instance.open();
  });
}
