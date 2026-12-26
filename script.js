function escapeHtml(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function getCoursePrice(course) {
    switch (course) {
        case "FE":
            return 6000000;
        case "BE":
            return 7000000;
        case "Fullstack":
            return 12000000;
        default:
            return null;
    }
}

function getDiscountRate(code) {
    const normalized = code.trim().toUpperCase();
    if (normalized === "") {
        return 0;
    }

    switch (normalized) {
        case "CODESTAR10":
            return 0.1;
        case "CODESTAR20":
            return 0.2;
        case "VIP500":
            return 0.05;
        default:
            return null;
    }
}

function calculateFinalAmount(basePrice, discountRate) {
    return Math.round(basePrice * (1 - discountRate));
}

function buildInstallmentSchedule(totalAmount, months) {
    const baseInstallment = Math.floor(totalAmount / months);
    const remainder = totalAmount % months;
    let remaining = totalAmount;
    const schedule = [];

    for (let month = 1; month <= months; month += 1) {
        const amount = month === months ? baseInstallment + remainder : baseInstallment;
        remaining = Math.max(0, remaining - amount);
        schedule.push({ month, amount, remaining });
    }

    return schedule;
}

function formatVnd(amount) {
    return `${amount.toLocaleString("vi-VN")}đ`;
}

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("tuitionForm");
    const errorBox = document.getElementById("errorBox");
    const errorList = document.getElementById("errorList");
    const resultBox = document.getElementById("resultBox");

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const course = document.getElementById("course").value.trim();
        const promoCode = document.getElementById("promoCode").value;
        const planInput = document.querySelector('input[name="plan"]:checked');
        const plan = planInput ? planInput.value : "";

        const errors = [];
        const basePrice = getCoursePrice(course);

        if (basePrice === null) {
            errors.push("Vui lòng chọn khoá học hợp lệ (FE / BE / Fullstack).");
        }

        if (plan !== "full" && plan !== "installment_3") {
            errors.push("Vui lòng chọn hình thức thanh toán hợp lệ.");
        }

        const discountRate = getDiscountRate(promoCode);
        if (promoCode.trim() !== "" && discountRate === null) {
            errors.push(`Mã giảm giá "${promoCode}" không hợp lệ.`);
        }

        if (errors.length > 0) {
            resultBox.classList.add("hidden");
            errorList.innerHTML = errors.map((err) => `<li>${escapeHtml(err)}</li>`).join("");
            errorBox.classList.remove("hidden");
            return;
        }

        errorBox.classList.add("hidden");

        const rate = discountRate ?? 0;
        const discountAmount = Math.round(basePrice * rate);
        const finalAmount = calculateFinalAmount(basePrice, rate);

        const schedule = plan === "installment_3"
            ? buildInstallmentSchedule(finalAmount, 3)
            : [{ month: 1, amount: finalAmount, remaining: 0 }];

        const rowsHtml = schedule
            .map(
                (row) => `
                    <tr>
                        <td>Tháng ${escapeHtml(row.month)}</td>
                        <td>${escapeHtml(formatVnd(row.amount))}</td>
                        <td>${escapeHtml(formatVnd(row.remaining))}</td>
                    </tr>
                `
            )
            .join("");

        resultBox.innerHTML = `
            <h2>Kết quả tính học phí</h2>
            <ul class="meta-list">
                <li><strong>Khoá học:</strong> ${escapeHtml(course)}</li>
                <li><strong>Mã giảm giá:</strong> ${promoCode.trim() !== "" ? escapeHtml(promoCode.trim()) : "Không áp dụng"}</li>
                <li><strong>Giá gốc:</strong> ${escapeHtml(formatVnd(basePrice))}</li>
                <li><strong>Giảm giá:</strong> -${escapeHtml(formatVnd(discountAmount))} (${escapeHtml(rate * 100)}%)</li>
                <li><strong>Thành tiền:</strong> ${escapeHtml(formatVnd(finalAmount))}</li>
            </ul>
            <h3>Bảng chi tiết thanh toán</h3>
            <table>
                <thead>
                    <tr>
                        <th>Kỳ / Tháng</th>
                        <th>Số tiền cần đóng</th>
                        <th>Dư nợ còn lại</th>
                    </tr>
                </thead>
                <tbody>${rowsHtml}</tbody>
            </table>
        `;

        resultBox.classList.remove("hidden");
    });
});