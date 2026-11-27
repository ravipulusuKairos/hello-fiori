using { demo.hellofiori as db } from '../db/schema';

@path: 'employees'
service EmployeeService {
  entity Employees as projection on db.Employees;
}
