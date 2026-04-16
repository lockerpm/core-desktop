import React from "react";
import { useTranslation } from "react-i18next";

import {
  Button,
} from '@lockerpm/design';

import {
  UsbOutlined
} from "@ant-design/icons";

const UnlockWith = (props) => {
  const { t } = useTranslation();
  const {
    loading = false,
    callingAPI = false,
    selectOtherMethod = () => {},
  } = props;

  return (
    <div>
      <p className="my-4 text-center">
        {t('auth_pages.sign_in.or_login_with')}
      </p>
      <div className="w-full flex flex-col gap-2">
        <Button
          className="w-full"
          size="large"
          ghost
          type="primary"
          icon={<UsbOutlined />}
          disabled={loading || callingAPI}
          onClick={() => selectOtherMethod('security_key')}
        >
          {t('auth_pages.sign_in.your_security_key')}
        </Button>
      </div>
    </div>
  );
}

export default UnlockWith;