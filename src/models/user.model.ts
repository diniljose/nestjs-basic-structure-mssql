// src/members/models/members.model.ts
export const UserTableDefinition = {
	tableName: 'users',
	columns: {
	  id: 'INT IDENTITY(1,1) PRIMARY KEY',
	  kalaId: 'NVARCHAR(255) NOT NULL',
	  lastName: 'NVARCHAR(255) NOT NULL',
	  name: 'NVARCHAR(255) NOT NULL',
	  created_date: 'DATETIME DEFAULT GETDATE()',
	  updated_date: 'DATETIME DEFAULT GETDATE()',
	},
  };
  