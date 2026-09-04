import React, { createContext, useContext, useState, useEffect } from 'react';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';

interface Gateway {
  id: string;
  name: string;
  image: string;
  supported: number;
  enabled: boolean;
  type: 'automatic' | 'manual';
  currencies?: string[];
  minLimit?: number;
  maxLimit?: number;
  charge?: string;
}

interface SystemConfigs {
  userRegistration: boolean;
  forceSsl: boolean;
  agreePolicy: boolean;
  forcePassword: boolean;
  kyc: boolean;
  emailVerify: boolean;
  emailNotify: boolean;
  mobileVerify: boolean;
  smsNotify: boolean;
  pushNotify: boolean;
  language: boolean;
  metamask: boolean;
  siteName: string;
  siteTitle: string;
  baseColor: string;
  secondaryColor: string;
  currency: string;
  currencySymbol: string;
  emailFromName: string;
  emailFromEmail: string;
  emailBody: string;
  gateways: Gateway[];
  updatedAt?: any;
}

const DEFAULT_GATEWAYS: Gateway[] = [
  { id: 'stripe', name: 'Stripe', image: 'https://seeklogo.com/images/S/stripe-logo-EB82236894-seeklogo.com.png', supported: 48, enabled: true, type: 'automatic' },
  { id: 'paypal', name: 'PayPal', image: 'https://www.paypalobjects.com/webstatic/mktg/logo/pp_cc_mark_111x69.jpg', supported: 32, enabled: true, type: 'automatic' },
  { id: 'coinbase', name: 'Coinbase Commerce', image: 'https://seeklogo.com/images/C/coinbase-logo-0A2C99933B-seeklogo.com.png', supported: 166, enabled: true, type: 'automatic' },
  { id: 'blockio', name: 'Block.io', image: 'https://www.block.io/images/logo-blockio-blue.png', supported: 3, enabled: false, type: 'automatic' },
  { id: 'coingate', name: 'CoinGate', image: 'https://upload.wikimedia.org/wikipedia/commons/e/ee/CoinGate-logo.png', supported: 50, enabled: false, type: 'automatic' },
  { id: 'flutterwave', name: 'Flutterwave', image: 'https://flutterwave.com/images/logo/logo-blue.svg', supported: 25, enabled: true, type: 'automatic' },
  { id: 'paystack', name: 'Paystack', image: 'https://paystack.com/assets/img/v3/paystack-logo-blue.svg', supported: 6, enabled: true, type: 'automatic' },
  { id: 'razorpay', name: 'Razorpay', image: 'https://razorpay.com/assets/razorpay-glyph.svg', supported: 1, enabled: true, type: 'automatic' },
  { id: 'bank', name: 'Bank Transfer', image: 'https://cdn-icons-png.flaticon.com/512/2830/2830284.png', supported: 1, enabled: true, type: 'manual', charge: '1.5%', minLimit: 100, maxLimit: 100000 },
  { id: 'btc-manual', name: 'Bitcoin (BTC)', image: 'https://seeklogo.com/images/B/bitcoin-logo-7B32832549-seeklogo.com.png', supported: 1, enabled: true, type: 'manual', charge: '0%', minLimit: 50, maxLimit: 10000 },
  { id: 'usdt-trc20', name: 'USDT (TRC20)', image: 'https://seeklogo.com/images/T/tether-usdt-logo-FA885730C3-seeklogo.com.png', supported: 1, enabled: true, type: 'manual', charge: '0%', minLimit: 10, maxLimit: 50000 },
  { id: 'skrill-manual', name: 'Skrill Manual', image: 'https://seeklogo.com/images/S/skrill-logo-FA699F26E6-seeklogo.com.png', supported: 1, enabled: true, type: 'manual', charge: '2%', minLimit: 20, maxLimit: 5000 },
  { id: 'perfect-money', name: 'Perfect Money', image: 'https://perfectmoney.is/img/logo.png', supported: 1, enabled: false, type: 'manual', charge: '1%', minLimit: 10, maxLimit: 2000 },
];

const DEFAULT_CONFIGS: SystemConfigs = {
  userRegistration: true,
  forceSsl: true,
  agreePolicy: true,
  forcePassword: false,
  kyc: true,
  emailVerify: false,
  emailNotify: true,
  mobileVerify: false,
  smsNotify: true,
  pushNotify: true,
  language: true,
  metamask: true,
  siteName: 'AI Trade Platform',
  siteTitle: 'Best Crypto Trading App',
  baseColor: '#6366f1',
  secondaryColor: '#0c0d38',
  currency: 'USD',
  currencySymbol: '$',
  emailFromName: 'AI Trade Admin',
  emailFromEmail: 'admin@aitrade.com',
  emailBody: `<!DOCTYPE html><html><head><meta charset="UTF-8"></head><body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;"><div style="background-color: #6366f1; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0;"><h1>{{site_name}}</h1></div><div style="padding: 20px; border: 1px solid #eee; border-top: none; border-radius: 0 0 10px 10px;"><h2>Hello {{fullname}},</h2><p>{{message}}</p><p>Username: {{username}}</p><hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;"><p style="font-size: 12px; color: #888;">© {{site_name}} Platform. All rights reserved.</p></div></body></html>`,
  gateways: DEFAULT_GATEWAYS,
};

interface SystemConfigContextType {
  configs: SystemConfigs;
  loading: boolean;
  updateConfigs: (newConfigs: Partial<SystemConfigs>) => Promise<void>;
}

const SystemConfigContext = createContext<SystemConfigContextType | undefined>(undefined);

export const SystemConfigProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [configs, setConfigs] = useState<SystemConfigs>(DEFAULT_CONFIGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const configDoc = doc(db, 'system_configs', 'main');
    
    const unsubscribe = onSnapshot(configDoc, (snapshot) => {
      if (snapshot.exists()) {
        setConfigs({ ...DEFAULT_CONFIGS, ...snapshot.data() } as SystemConfigs);
      } else {
        // Initialize if doesn't exist
        setDoc(configDoc, DEFAULT_CONFIGS).catch((err) => {
          console.warn("Could not write default system_configs (insufficient permissions or offline):", err);
        });
      }
      setLoading(false);
    }, (error) => {
      console.error("Error fetching system configs:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const updateConfigs = async (newConfigs: Partial<SystemConfigs>) => {
    try {
      const configDoc = doc(db, 'system_configs', 'main');
      await setDoc(configDoc, { ...configs, ...newConfigs, updatedAt: new Date() }, { merge: true });
    } catch (error) {
      console.error("Error updating system configs:", error);
      throw error;
    }
  };

  return (
    <SystemConfigContext.Provider value={{ configs, loading, updateConfigs }}>
      {children}
    </SystemConfigContext.Provider>
  );
};

export const useSystemConfig = () => {
  const context = useContext(SystemConfigContext);
  if (context === undefined) {
    throw new Error('useSystemConfig must be used within a SystemConfigProvider');
  }
  return context;
};
