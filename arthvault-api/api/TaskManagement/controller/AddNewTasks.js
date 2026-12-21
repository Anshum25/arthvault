const sqlEsc = require("../../../exports/SqlEscape");
const GenerateID = require("../../Common/GenerateID")
const moment = require('moment');
const { ExecuteQuery } = require("../../../exports/ExecuteQuery");


const AddNewTasks = async(task_description,task_due_date,user_code) =>{
    const task_id=GenerateID(10);
    const task_date=moment().format('YYYY-MM-DD');
    const task_status='pending';

    const query=`INSERT INTO frontend_user_tasks VALUES (${sqlEsc(task_id)},${sqlEsc(user_code)},${sqlEsc(task_description)},${sqlEsc(task_date)},${sqlEsc(task_due_date)},${sqlEsc(task_status)})`;

    try {
        await ExecuteQuery(query);
        return {
            error: false,
            task_id:task_id
        };
    } catch (error) {
        return {
            error: true
        }
    }
}

module.exports=AddNewTasks;
