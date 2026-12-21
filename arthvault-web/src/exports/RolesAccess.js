const ROLES_ACCESS = {
    'SA': {
        title: 'Super Admin',
        access: ['dashboard', 'strategy', 'portfolio', 'transaction', 'reports', 'funds', 'clients', 'roles']
    },
    'SU': {
        title: 'Super User',
        access: ['dashboard', 'strategy', 'portfolio', 'transaction', 'reports', 'funds', 'clients', 'roles']
    },
    'TRD': {
        title: 'Trader',
        access: ['transaction']
    },
    'OPR': {
        title: 'Operations',
        access: ['reports', 'funds', 'clients']
    },
    'MRK': {
        title: 'Marketing',
        access: ['reports', 'clients']
    },
    'TOU': {
        title: 'Trader & Operations',
        access: ['transaction', 'reports', 'funds', 'clients']
    },
    'TMU': {
        title: 'Trader & Marketing',
        access: ['transaction', 'reports', 'clients']
    },
    'OMU': {
        title: 'Operations & Marketing',
        access: ['transaction', 'reports', 'funds', 'clients']
    },
    'TMO': {
        title: 'Trading & Operations & Marketing',
        access: ['transaction', 'reports', 'funds', 'clients']
    },
    "MAC": {
        title: 'Managed Account Customer',
        access: ['dashboard', 'strategy', 'portfolio', 'transaction', 'reports', 'funds']
    },
    'BRC': {
        title: 'Broking Customer',
        access: ['dashboard', 'strategy', 'portfolio', 'transaction', 'reports', 'funds']
    }
};

module.exports = ROLES_ACCESS;
