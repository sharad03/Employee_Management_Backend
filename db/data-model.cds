using {managed} from '@sap/cds/common';

entity T_EMPLOYEE_MASTER{
    key EMPLOYEE_ID :String;
    FIRST_NAME:String(50);
    LAST_NAME:String(50);
    EMAIL:String(100);
    DATE_OF_BIRTH:Date;
    EMP_STATUS_ID:Association to EMPLOYEE_STATUS @assert.target;
    STATUS_CHANGED_DATE: Date;
}


entity T_EMPLOYEE_QUALIFICATIONS{
    key QUALIFICATION_ID :UUID @cuid;
    EMPLOYEE_ID:Association to one T_EMPLOYEE_MASTER;
    DEGREE:String(100);
    UNIVERSITY:String(100);
    GRADUATION_YEAR:String;
}

entity EMPLOYEE_STATUS{
    key EMP_STATUS_ID:String(50);
    STATUS_NAME :String(100);
}

entity V_EMPLOYEE as select from T_EMPLOYEE_MASTER as EMP inner join T_EMPLOYEE_QUALIFICATIONS as Qual on Qual.EMPLOYEE_ID.EMPLOYEE_ID =EMP.EMPLOYEE_ID
{
    key EMP.EMPLOYEE_ID,
    EMP.FIRST_NAME,
    EMP.LAST_NAME,
    EMP.EMAIL,
    EMP.DATE_OF_BIRTH,
    Qual.DEGREE,
    Qual.UNIVERSITY,
    Qual.GRADUATION_YEAR,
    EMP.EMP_STATUS_ID.STATUS_NAME as EMP_STATUS_NAME,
    EMP.STATUS_CHANGED_DATE


}