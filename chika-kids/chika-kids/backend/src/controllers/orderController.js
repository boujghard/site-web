const { sendOrderEmail } = require("../utils/mailer");

function cleanText(value) {
    return typeof value === "string" ? value.trim() : "";
}

exports.createOrder = async (req, res) => {
    try {
        const customerName = cleanText(req.body?.customerName);
        const phone = cleanText(req.body?.phone);
        const wilaya = cleanText(req.body?.wilaya);
        const address = cleanText(req.body?.address);
        const notes = cleanText(req.body?.notes);
        const items = Array.isArray(req.body?.items) ? req.body.items : [];
        const totalPrice = req.body?.totalPrice;

        if (!customerName || !phone || !wilaya) {
            return res.status(400).json({
                success: false,
                message: "يرجى ملء الاسم الكامل، رقم الهاتف، والولاية."
            });
        }

        await sendOrderEmail({
            customerName,
            phone,
            wilaya,
            address,
            notes,
            items,
            totalPrice
        });

        return res.status(201).json({
            success: true,
            message: "تم إرسال طلبيتك بنجاح! سنتواصل معك قريباً."
        });
    } catch (error) {
        console.error("createOrder error:", {
            code: error.code,
            responseCode: error.responseCode,
            message: error.message
        });

        const responseBody = {
            success: false,
            message: "حدث خطأ أثناء إرسال الطلبية، حاول مرة أخرى."
        };

        if (process.env.NODE_ENV !== "production") {
            responseBody.debugError = error.message;
        }

        return res.status(500).json(responseBody);
    }
};