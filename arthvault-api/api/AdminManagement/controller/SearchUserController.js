const { SearchUser } = require("../services/SearchUser");

const SearchUserController = async (req, res, next) => {
    try {
        const { query } = req.params;
        const user_info = await SearchUser(query);
        res.json({ error: false, data: user_info });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: true, message: 'Failed to search mutual funds' });
    }
};


module.exports = {SearchUserController};
