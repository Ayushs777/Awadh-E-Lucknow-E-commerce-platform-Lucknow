import Razorpay from "razorpay";

const keyId = "rzp_test_SzQWIEGbtIP8HK";
const keySecret = "I9kukXHSgnT2wp2HXSxKVBKl";

const instance = new Razorpay({
  key_id: keyId,
  key_secret: keySecret,
});

async function test() {
  try {
    const options = {
      amount: 100, // 1 INR
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };
    const order = await instance.orders.create(options);
    console.log("Success:", order);
  } catch (error) {
    console.error("Razorpay Error:", error);
  }
}

test();
