/* eslint-disable no-import-assign */
import React, { useEffect, useState, useMemo } from "react";
import { useSelector } from 'react-redux';
import { useTranslation } from "react-i18next";
import { useNavigate, useLocation } from 'react-router-dom';

import {
  Card,
  Input,
  Form,
  Button,
  Avatar,
  Row,
  Col,
  Spin
} from '@lockerpm/design';

import {
  ArrowLeftOutlined,
  UsbOutlined
} from "@ant-design/icons";

import formsComponents from "../../components/forms";;
import authComponents from "./components";

import images from "../../assets/images";

import commonServices from "../../services/common";
import authServices from "../../services/auth";

import global from "../../config/global";
import common from "../../utils/common";

const Lock = () => {
  const { SecurityKey } = formsComponents;
  const { Logo } = authComponents;
  const { AuthBgImage } = images;
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const isConnected = useSelector((state) => state.service.isConnected)
  const locale = useSelector((state) => state.system.locale);
  const userInfo = useSelector((state) => state.auth.userInfo);
  const isLoading = useSelector((state) => state.system.isLoading);

  const [loading, setLoading] = useState(false);
  const [callingAPI, setCallingAPI] = useState(false);
  const [logging, setLogging] = useState(false);
  const [form] = Form.useForm();
  const [serviceUser, setServiceUser] = useState(false)
  const [step, setStep] = useState(0);
  const [otherMethod, setOtherMethod] = useState(null)

  const query = common.convertStringToQuery(location.search);

  useEffect(() => {
    common.fetchUserInfo();
  }, [])

  useEffect(() => {
    if (userInfo?.email) {
      if (!userInfo?.is_factor2 && userInfo?.require_2fa && userInfo?.is_password_changed) {
        global.navigate(global.keys.SETUP_2FA, {}, { email: preLogin.email });
      } else if (!userInfo.is_password_changed || (userInfo.is_require_passwordless && userInfo.login_method === 'password')) {
        global.navigate(global.keys.AUTHENTICATE, {}, { email: userInfo.email })
      } else {
        getServiceUser();
      }
    }
  }, [userInfo?.email, isConnected])

  useEffect(() => {
    if (step === 1 && userInfo?.login_method === 'passwordless') {
      setOtherMethod('security_key');
    }
  }, [userInfo, step]);


  const description = useMemo(() => {
    if (userInfo?.sync_all_platforms) {
      return t('lock.cross_platform_sync_enable')
    }
    return userInfo?.login_method === 'passwordless' ? t('lock.connect_key') : t('lock.description')
  }, [userInfo])

  const handleUnlock = async () => {
    if (serviceUser) {
      await handleSubmit(serviceUser)
    } else {
      form.validateFields().then(async (values) => {
        await handleSubmit(values)
      })
    }
  }

  const handleSubmit = async (values) => {
    setCallingAPI(true);
    const payload = {
      ...values,
      keyB64: values.key,
      email: userInfo.email,
      username: userInfo.email,
      sync_all_platforms: userInfo.sync_all_platforms,
      unlock_method: values.unlock_method || otherMethod,
      kdf: userInfo.kdf,
      kdf_iterations: userInfo.kdf_iterations
    }
    await common.unlockToVault(payload, query, () => {
      const returnUrl = query?.return_url ? decodeURIComponent(query?.return_url) : '/';
      navigate(returnUrl);
    })
    setCallingAPI(false)
  }

  const getServiceUser = async () => {
    setLoading(true);
    if (userInfo?.sync_all_platforms) {
      if (isConnected) {
        try {
          const serviceUser = await service.getCurrentUser();
          if (serviceUser?.email === userInfo.email) {
            const cacheData = await service.getCacheData();
            setOtherMethod(cacheData?.unlock_method || null);
            setServiceUser(serviceUser);
          } else {
            setStep(1)
          }
        } catch (error) {
          await commonServices.reset_service();
          setStep(1)
        }
      } else {
        setStep(1)
      }
    } else {
      setStep(1)
    }
    setLoading(false)
  }

  const handleLogout = async () => {
    setLogging(true);
    await authServices.logout();
    setLogging(false);
  }

  return (
    <></>
  );
}

export default Lock;