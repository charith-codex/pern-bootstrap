import { DataTypes, Model } from 'sequelize'
import { sequelize } from '@/config/db'

export type UserRole = "customer" | "seller" | "manager" | "admin";

export class User extends Model {
  declare public id: string
  declare public name: string
  declare public email: string
  declare public emailVerified: boolean
  declare public image: string | null
  declare public role: string
  declare public createdAt: Date
  declare public updatedAt: Date
}

User.init(
  {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    emailVerified: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'email_verified',
    },
    image: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    role: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'customer',
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'created_at',
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'updated_at',
    },
  },
  {
    sequelize,
    tableName: 'user', // Better auth creates the table as 'user'
    timestamps: true, // we mapped createdAt and updatedAt
  }
)
