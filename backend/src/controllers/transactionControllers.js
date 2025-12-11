import { sql } from "../config/db.js";

export const getTransactionsByUserId = async (req, res) => {
    try {
        const { userId } = req.params;

        const transactions = await sql`
                SELECT * FROM transactions WHERE user_id = ${userId} ORDER BY created_at DESC
            `;

        return res.status(200).json({ message: "Transactions fetched successfully", transactions });
    } catch (error) {
        console.log("Error fetching transaction: ", error);
        return res.status(500).json({ message: "Internal server error" });
    }
}

export const createTransaction = async (req, res) => {
    try {
        const { title, amount, category, user_id } = req.body;

        if (!title || !category || !user_id || amount === undefined) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const transaction = await sql`
                INSERT INTO transactions (user_id, title, amount, category)
                VALUES (${user_id}, ${title}, ${amount}, ${category})
                RETURNING *
            `;

        return res.status(201).json({ message: "Transaction created successfully", transaction: transaction[0] });
    } catch (error) {
        console.log("Error creating transaction: ", error);
        return res.status(500).json({ message: "Internal server error" });
    }

}

export const deleteTransactionById = async (req, res) => {
    try {
        const { id } = req.params;

        if (isNaN(parseInt(id))) {
            return res.status(400).json({ message: "Invalid Transaction ID" });
        }

        const transaction = await sql`
                DELETE FROM transactions WHERE id = ${id} RETURNING *
            `;

        if (transaction.length === 0) {
            return res.status(404).json({ message: "Transaction not found" });
        }

        return res.status(200).json({ message: "Transaction deleted successfully", transaction: transaction[0] });
    } catch (error) {
        console.log("Error deleting transaction: ", error);
        return res.status(500).json({ message: "Internal server error" });
    }
}

export const getSummaryByUserId = async (req, res) => {
    try {
        const { userId } = req.params;

        const balacneResult = await sql`
            SELECT COALESCE(SUM(amount), 0) AS balance FROM transactions WHERE user_id = ${userId}
        `;

        const incomeResult = await sql`
            SELECT COALESCE(SUM(amount), 0) AS income FROM transactions WHERE user_id = ${userId} AND amount > 0
        `;

        const expenseResult = await sql`
            SELECT COALESCE(SUM(amount), 0) AS expense FROM transactions WHERE user_id = ${userId} AND amount < 0
        `;

        res.status(200).json({
            balance: balacneResult[0].balance,
            income: incomeResult[0].income,
            expense: expenseResult[0].expense
        });

    } catch (error) {
        console.log("Error getting transaction summary: ", error);
        return res.status(500).json({ message: "Internal server error" });
    }
}