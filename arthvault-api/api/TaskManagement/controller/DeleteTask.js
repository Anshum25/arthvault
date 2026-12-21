const sqlEsc = require("../../../exports/SqlEscape");
const queryAsync = require("../../Common/QueryAsync");


const DeleteTask = async (task_id) =>{
    const query=`DELETE FROM frontend_user_tasks WHERE task_id=${sqlEsc(task_id)}`;

    try {
        await queryAsync(query);
        return{
            error:false,
        }
    } catch (error) {
        console.log(error);
        return{
            error:true,
        }
    }
}

module.exports=DeleteTask
