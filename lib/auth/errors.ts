export class AuthenticationRequiredError extends Error {
  constructor() {
    super('Authentication is required.')
    this.name = 'AuthenticationRequiredError'
  }
}

export class OrganizationAccessRequiredError extends Error {
  constructor() {
    super('An active organization membership is required.')
    this.name = 'OrganizationAccessRequiredError'
  }
}

export class OrganizationSelectionRequiredError extends Error {
  constructor() {
    super('Select an organization before accessing organization data.')
    this.name = 'OrganizationSelectionRequiredError'
  }
}

export class SupabaseUnavailableError extends Error {
  constructor() {
    super('Authentication or organization services are unavailable.')
    this.name = 'SupabaseUnavailableError'
  }
}
