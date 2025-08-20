using T_EMPLOYEE_MASTER as master from '../db/data-model';
using T_EMPLOYEE_QUALIFICATIONS as qualify from '../db/data-model';
using EMPLOYEE_STATUS as emp_status from'../db/data-model';
using V_EMPLOYEE as views from '../db/data-model';


service EMPService @(path:'/EMPservice'){
    entity employee as  projection on master;
    entity qualifications as projection on qualify;
    entity status as projection on emp_status;
    entity View as projection on views;

    action uploadData(csv:LargeString)returns array of aResponse;
    type aResponse{
        EMPLOYEE_ID:String;
        Uploaded:String;
        Error:String;
    }
    

    action oldEmployeeCleanUp() returns array of log;
    type log{
        Employee_ID:String;
        Message:String;
        Deleted:String;
    }
}