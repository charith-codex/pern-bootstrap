import { DataTypes, Model } from 'sequelize'
import { sequelize } from '@/config/db'
import { User } from './user.model'

export class Session extends Model {
  declare public id: string
  declare public expiresAt: Date
  declare public token: string
  declare public createdAt: Date
  declare public updatedAt: Date
  declare public ipAddress: string | null
  declare public userAgent: string | null
  declare public userId: string
}

Session.init(
  {
    id: { type: DataTypes.STRING, primaryKey: true },
    expiresAt: { type: DataTypes.DATE, allowNull: false, field: 'expires_at' },
    token: { type: DataTypes.STRING, allowNull: false, unique: true },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW, field: 'created_at' },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW, field: 'updated_at' },
    ipAddress: { type: DataTypes.STRING, allowNull: true, field: 'ip_address' },
    userAgent: { type: DataTypes.STRING, allowNull: true, field: 'user_agent' },
    userId: { type: DataTypes.STRING, allowNull: false, field: 'user_id', references: { model: User, key: 'id' }, onDelete: 'CASCADE' },
  },
  { sequelize, tableName: 'session', timestamps: true }
)

export class Account extends Model {
  declare public id: string
  declare public accountId: string
  declare public providerId: string
  declare public userId: string
  declare public accessToken: string | null
  declare public refreshToken: string | null
  declare public idToken: string | null
  declare public accessTokenExpiresAt: Date | null
  declare public refreshTokenExpiresAt: Date | null
  declare public scope: string | null
  declare public password: string | null
  declare public createdAt: Date
  declare public updatedAt: Date
}

Account.init(
  {
    id: { type: DataTypes.STRING, primaryKey: true },
    accountId: { type: DataTypes.STRING, allowNull: false, field: 'account_id' },
    providerId: { type: DataTypes.STRING, allowNull: false, field: 'provider_id' },
    userId: { type: DataTypes.STRING, allowNull: false, field: 'user_id', references: { model: User, key: 'id' }, onDelete: 'CASCADE' },
    accessToken: { type: DataTypes.STRING, allowNull: true, field: 'access_token' },
    refreshToken: { type: DataTypes.STRING, allowNull: true, field: 'refresh_token' },
    idToken: { type: DataTypes.STRING, allowNull: true, field: 'id_token' },
    accessTokenExpiresAt: { type: DataTypes.DATE, allowNull: true, field: 'access_token_expires_at' },
    refreshTokenExpiresAt: { type: DataTypes.DATE, allowNull: true, field: 'refresh_token_expires_at' },
    scope: { type: DataTypes.STRING, allowNull: true },
    password: { type: DataTypes.STRING, allowNull: true },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW, field: 'created_at' },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW, field: 'updated_at' },
  },
  { sequelize, tableName: 'account', timestamps: true }
)

export class Verification extends Model {
  declare public id: string
  declare public identifier: string
  declare public value: string
  declare public expiresAt: Date
  declare public createdAt: Date
  declare public updatedAt: Date
}

Verification.init(
  {
    id: { type: DataTypes.STRING, primaryKey: true },
    identifier: { type: DataTypes.STRING, allowNull: false },
    value: { type: DataTypes.STRING, allowNull: false },
    expiresAt: { type: DataTypes.DATE, allowNull: false, field: 'expires_at' },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW, field: 'created_at' },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW, field: 'updated_at' },
  },
  { sequelize, tableName: 'verification', timestamps: true }
)

// Relationships
User.hasMany(Session, { foreignKey: 'userId', as: 'sessions' })
Session.belongsTo(User, { foreignKey: 'userId', as: 'user' })

User.hasMany(Account, { foreignKey: 'userId', as: 'accounts' })
Account.belongsTo(User, { foreignKey: 'userId', as: 'user' })
