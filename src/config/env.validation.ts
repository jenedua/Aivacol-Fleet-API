import * as Joi from 'joi';

export interface EnvironmentVariables {
  NODE_ENV: 'development' | 'test' | 'production';
  APP_PORT: number;
  DATABASE_HOST: string;
  DATABASE_PORT: number;
  DATABASE_USER: string;
  DATABASE_PASSWORD: string;
  DATABASE_NAME: string;
  JWT_SECRET: string;
  JWT_EXPIRES_IN: string;
  REDIS_HOST: string;
  REDIS_PORT: number;
  VEHICLES_CACHE_TTL: number;
  MONGODB_URI?: string;
  RABBITMQ_URL?: string;
}

export function validateEnv(config: Record<string, unknown>): EnvironmentVariables {
  const schema = Joi.object<EnvironmentVariables>({
    NODE_ENV: Joi.string().valid('development', 'test', 'production').default('development'),
    APP_PORT: Joi.number().port().default(3000),
    DATABASE_HOST: Joi.string().required(),
    DATABASE_PORT: Joi.number().port().default(1433),
    DATABASE_USER: Joi.string().required(),
    DATABASE_PASSWORD: Joi.string().required(),
    DATABASE_NAME: Joi.string().required(),
    JWT_SECRET: Joi.string().min(16).required(),
    JWT_EXPIRES_IN: Joi.string().default('1d'),
    REDIS_HOST: Joi.string().required(),
    REDIS_PORT: Joi.number().port().default(6379),
    VEHICLES_CACHE_TTL: Joi.number().integer().positive().default(60),
    MONGODB_URI: Joi.string().optional(),
    RABBITMQ_URL: Joi.string().optional(),
  });

  const { error, value } = schema.validate(config, {
    abortEarly: false,
    allowUnknown: true,
    convert: true,
  });

  if (error) {
    throw new Error(`Invalid environment variables: ${error.message}`);
  }

  return value;
}
