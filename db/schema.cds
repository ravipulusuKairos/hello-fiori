namespace demo.hellofiori;

using { cuid } from '@sap/cds/common';

entity Employees : cuid {
  name       : String(120) not null @mandatory;
  email      : String(254) not null @mandatory @assert.format: '^[^ @]+@[^ @]+[.][^ @]+$';
  department : String(120) not null @mandatory;
}
